angular.module('fitnessApp')
.controller('MainCtrl', function(ApiService, $scope, $timeout) {
  const vm = this;
  vm.users = [];
  vm.selectedUser = null;

  vm.newUser = {};
  vm.exForm = { activity: '', durationMin: null, caloriesBurned: null, notes: '' };
  vm.mealForm = { mealType: 'Breakfast', itemsText: '', calories: null, notes: '' };

  vm.auth = { name: '', email: '', password: '' };
  vm.showLogin = false;
  vm.currentUser = null;

  vm.loadUsers = function() {
    ApiService.getUsers().then(data => vm.users = data);
  };

  vm.createUser = function() {
    if (!vm.newUser.name) return;
    ApiService.createUser(vm.newUser).then(user => {
      vm.newUser = {};
      vm.selectUser(user);
      vm.loadUsers();
    });
  };

  vm.selectUser = function(user) {
    vm.selectedUser = user;
    vm.loadExercises();
    vm.loadMeals();
  };

  vm.addExercise = function() {
    if (!vm.selectedUser) return alert('Select a user first');
    if (!vm.isLogged()) return alert('Please login/register first to add exercises/meals.');
    const ex = {
      activity: vm.exForm.activity,
      durationMin: vm.exForm.durationMin,
      caloriesBurned: vm.exForm.caloriesBurned,
      notes: vm.exForm.notes
    };
    ApiService.addExercise(ex).then(() => {
      vm.exForm = { activity: '', durationMin: null, caloriesBurned: null, notes: '' };
      vm.loadExercises();
    }).catch(err => alert(err.data && err.data.error ? err.data.error : 'Error'));
  };

  vm.loadExercises = function() {
    if (!vm.selectedUser) return;
    ApiService.getExercises(vm.selectedUser._id).then(data => vm.exercises = data);
  };

  vm.deleteExercise = function(id) {
    ApiService.deleteExercise(id).then(() => vm.loadExercises()).catch(err => alert(err.data && err.data.error ? err.data.error : 'Error'));
  };

  vm.addMeal = function() {
    if (!vm.selectedUser) return alert('Select a user first');
    if (!vm.isLogged()) return alert('Please login/register first to add exercises/meals.');
    const m = {
      mealType: vm.mealForm.mealType,
      items: (vm.mealForm.itemsText || '').split(',').map(s => s.trim()).filter(Boolean),
      calories: vm.mealForm.calories,
      notes: vm.mealForm.notes
    };
    ApiService.addMeal(m).then(() => {
      vm.mealForm = { mealType: 'Breakfast', itemsText: '', calories: null, notes: '' };
      vm.loadMeals();
      vm.drawChart();
    }).catch(err => alert(err.data && err.data.error ? err.data.error : 'Error'));
  };

  vm.loadMeals = function() {
    if (!vm.selectedUser) return;
    ApiService.getMeals(vm.selectedUser._id).then(data => {
      vm.meals = data;
      $timeout(() => vm.drawChart(), 200);
    });
  };

  vm.deleteMeal = function(id) {
    ApiService.deleteMeal(id).then(() => vm.loadMeals()).catch(err => alert(err.data && err.data.error ? err.data.error : 'Error'));
  };

  // Auth
  vm.register = function() {
    if (!vm.auth.name || !vm.auth.email || !vm.auth.password) return alert('Fill all fields');
    ApiService.register(vm.auth).then(res => {
      localStorage.setItem('ft_token', res.token);
      vm.currentUser = res.user;
      vm.showLogin = false;
      vm.loadUsers();
    }).catch(err => alert(err.data && err.data.error ? err.data.error : 'Error'));
  };

  vm.login = function() {
    if (!vm.auth.email || !vm.auth.password) return alert('Fill email & password');
    ApiService.login(vm.auth).then(res => {
      localStorage.setItem('ft_token', res.token);
      vm.currentUser = res.user;
      vm.showLogin = false;
      vm.loadUsers();
    }).catch(err => alert(err.data && err.data.error ? err.data.error : 'Error'));
  };

  vm.logout = function() {
    localStorage.removeItem('ft_token');
    vm.currentUser = null;
  };

  vm.isLogged = function() {
    return !!localStorage.getItem('ft_token');
  };

  // Charting: calories per day
  vm.drawChart = function() {
    if (!vm.meals) return;
    // aggregate calories per day for last 14 days
    const days = {};
    const now = new Date();
    for (let i=0;i<14;i++){
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate()-i);
      days[d.toISOString().slice(0,10)] = 0;
    }
    vm.meals.forEach(m => {
      const d = new Date(m.date).toISOString().slice(0,10);
      if (d in days) days[d] += (m.calories || 0);
    });
    const labels = Object.keys(days).reverse();
    const data = labels.map(l => days[l]);
    const ctx = document.getElementById('calChart');
    if (!ctx) return;
    if (vm._chart) vm._chart.destroy();
    vm._chart = new Chart(ctx, {
      type: 'bar',
      data: { labels: labels, datasets: [{ label: 'Calories', data: data }] },
      options: { responsive: true, maintainAspectRatio: false }
    });
  };

  // Init
  vm.loadUsers();
  vm.exercises = [];
  vm.meals = [];
});
