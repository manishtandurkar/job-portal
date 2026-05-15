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

    // Root controller — drives navbar auth state
    .controller('AppController', ['AuthService', '$location', function (AuthService, $location) {
      var vm = this;
      vm.auth = AuthService;

      // Check session on bootstrap
      AuthService.checkAuth();

      vm.logout = function () {
        AuthService.logout().then(function () {
          $location.path('/');
        });
      };
    }]);

}());
