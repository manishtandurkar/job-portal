(function () {
  'use strict';

  angular
    .module('jobPortalApp')
    .controller('HomeController', ['JobService', '$location', function (JobService, $location) {
      var vm = this;

      vm.searchQuery    = '';
      vm.searchLocation = '';
      vm.featuredJobs   = [];
      vm.loading        = false;
      vm.error          = null;

      vm.search = function () {
        var params = {};
        if (vm.searchQuery.trim())    params.search   = vm.searchQuery.trim();
        if (vm.searchLocation.trim()) params.location = vm.searchLocation.trim();
        $location.path('/jobs').search(params);
      };

      vm.viewJob = function (id) {
        $location.path('/jobs/' + id);
      };

      vm.applyForJob = function (id, $event) {
        $event.stopPropagation();
        $location.path('/apply/' + id);
      };

      vm.badgeClass = badgeClass;

      function loadFeatured() {
        vm.loading = true;
        JobService.getJobs()
          .then(function (jobs) {
            // Show 3 most-recently-posted jobs as featured
            vm.featuredJobs = jobs.slice(0, 3);
          })
          .catch(function () {
            vm.error = 'Could not load jobs. Make sure PHP is running.';
          })
          .finally(function () { vm.loading = false; });
      }

      loadFeatured();
    }]);

  function badgeClass(type) {
    var map = {
      'Full-time':  'badge-fulltime',
      'Part-time':  'badge-parttime',
      'Contract':   'badge-contract',
      'Remote':     'badge-remote',
      'Internship': 'badge-internship',
    };
    return map[type] || 'badge-contract';
  }

  // Share badgeClass with other controllers via a helper on the module
  angular.module('jobPortalApp').value('badgeClass', badgeClass);

}());
