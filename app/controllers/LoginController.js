(function () {
  'use strict';

  angular
    .module('jobPortalApp')
    .controller('LoginController', ['AuthService', '$location', function (AuthService, $location) {
      var vm = this;

      vm.credentials = { username: '', password: '', remember: false };
      vm.loading = false;
      vm.error   = null;

      // Redirect already-authenticated recruiter to dashboard
      AuthService.checkAuth().then(function (data) {
        if (data.logged_in) {
          $location.path('/recruiter/dashboard');
        }
      });

      vm.login = function () {
        vm.error = null;

        if (!vm.credentials.username || !vm.credentials.password) {
          vm.error = 'Please enter your username and password.';
          return;
        }

        vm.loading = true;
        AuthService.login(vm.credentials.username, vm.credentials.password, vm.credentials.remember)
          .then(function () {
            $location.path('/recruiter/dashboard');
          })
          .catch(function (err) {
            vm.error = (err.data && err.data.error) || 'Login failed. Please check your credentials.';
          })
          .finally(function () { vm.loading = false; });
      };
    }]);

}());
