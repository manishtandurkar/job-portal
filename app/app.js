(function () {
  'use strict';

  angular
    .module('jobPortalApp', ['ngRoute'])
    .config(['$routeProvider', '$locationProvider', function ($routeProvider, $locationProvider) {

      $routeProvider
        .when('/', {
          templateUrl: 'app/views/home.html',
          controller:  'HomeController',
          controllerAs: 'vm',
        })
        .when('/jobs', {
          templateUrl: 'app/views/jobs.html',
          controller:  'JobsController',
          controllerAs: 'vm',
        })
        .when('/jobs/:id', {
          templateUrl: 'app/views/job-detail.html',
          controller:  'JobDetailController',
          controllerAs: 'vm',
        })
        .when('/apply/:id', {
          templateUrl: 'app/views/apply.html',
          controller:  'ApplyController',
          controllerAs: 'vm',
        })
        .when('/login', {
          templateUrl: 'app/views/login.html',
          controller:  'LoginController',
          controllerAs: 'vm',
        })
        .when('/recruiter/dashboard', {
          templateUrl: 'app/views/recruiter-dashboard.html',
          controller:  'RecruiterController',
          controllerAs: 'vm',
        })
        .otherwise({ redirectTo: '/' });

    }])

    .filter('salaryDisplay', function () {
      return function (salary, currency) {
        if (!salary) return '';
        if (currency === 'INR') {
          var lpa = Math.round(salary / 100000);
          return '₹' + lpa + ' LPA';
        }
        return '$' + Number(salary).toLocaleString() + '/yr';
      };
    })

    // Root controller — drives navbar auth state + theme
    .controller('AppController', ['AuthService', '$location', function (AuthService, $location) {
      var vm = this;
      vm.auth = AuthService;

      vm.isPath = function (path) {
        return $location.path() === path || (path === '/jobs' && $location.path().indexOf('/jobs') === 0);
      };

      // Check session on bootstrap
      AuthService.checkAuth();

      vm.isDark = localStorage.getItem('theme') === 'dark';
      if (vm.isDark) document.body.classList.add('dark');

      vm.toggleTheme = function () {
        vm.isDark = !vm.isDark;
        if (vm.isDark) {
          document.body.classList.add('dark');
          localStorage.setItem('theme', 'dark');
        } else {
          document.body.classList.remove('dark');
          localStorage.setItem('theme', 'light');
        }
      };

      vm.logout = function () {
        AuthService.logout().then(function () {
          $location.path('/');
        });
      };
    }]);

}());
