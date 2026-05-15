(function () {
  'use strict';

  angular
    .module('jobPortalApp')
    .controller('JobDetailController', ['JobService', '$routeParams', '$location', 'badgeClass', function (JobService, $routeParams, $location, badgeClass) {
      var vm = this;

      vm.job      = null;
      vm.loading  = false;
      vm.error    = null;
      vm.badgeClass = badgeClass;

      vm.apply = function () {
        $location.path('/apply/' + vm.job.id);
      };

      vm.back = function () {
        $location.path('/jobs');
      };

      function loadJob() {
        vm.loading = true;
        JobService.getJob($routeParams.id)
          .then(function (job) { vm.job = job; })
          .catch(function () { vm.error = 'Job listing not found.'; })
          .finally(function () { vm.loading = false; });
      }

      loadJob();
    }]);

}());
