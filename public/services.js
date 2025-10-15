angular.module('fitnessApp')
.service('ApiService', function($http, API_BASE) {
  const authHeaders = () => {
    const token = localStorage.getItem('ft_token');
    return token ? { headers: { Authorization: 'Bearer ' + token } } : {};
  };

  // Auth
  this.register = (payload) => $http.post(API_BASE + '/auth/register', payload).then(r => r.data);
  this.login = (payload) => $http.post(API_BASE + '/auth/login', payload).then(r => r.data);

  // Users
  this.createUser = (u) => $http.post(API_BASE + '/users', u).then(r => r.data);
  this.getUsers = () => $http.get(API_BASE + '/users').then(r => r.data);
  this.getUser = (id) => $http.get(API_BASE + '/users/' + id).then(r => r.data);
  this.updateUser = (id, u) => $http.put(API_BASE + '/users/' + id, u).then(r => r.data);

  // Exercises & Meals (protected)
  this.addExercise = (ex) => $http.post(API_BASE + '/exercises', ex, authHeaders()).then(r => r.data);
  this.getExercises = (userId) => $http.get(API_BASE + '/exercises/user/' + userId).then(r => r.data);
  this.deleteExercise = (id) => $http.delete(API_BASE + '/exercises/' + id, authHeaders()).then(r => r.data);

  this.addMeal = (m) => $http.post(API_BASE + '/meals', m, authHeaders()).then(r => r.data);
  this.getMeals = (userId) => $http.get(API_BASE + '/meals/user/' + userId).then(r => r.data);
  this.deleteMeal = (id) => $http.delete(API_BASE + '/meals/' + id, authHeaders()).then(r => r.data);
});
