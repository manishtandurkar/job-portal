(function () {
  'use strict';

  angular
    .module('jobPortalApp')
    .controller('JobsController', ['JobService', '$location', 'badgeClass', function (JobService, $location, badgeClass) {
      var vm = this;

      var search   = $location.search();
      vm.filters   = {
        search:     search.search    || '',
        location:   search.location  || '',
        type:       search.type      || '',
        minSalary:  search.min_salary || '',
        maxSalary:  search.max_salary || '',
      };
      vm.jobs      = [];
      vm.loading   = false;
      vm.error     = null;
      vm.jobTypes  = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'];
      vm.badgeClass = badgeClass;

      vm.applyFilters = function () { loadJobs(); };

      vm.clearFilters = function () {
        vm.filters = { search: '', location: '', type: '', minSalary: '', maxSalary: '' };
        loadJobs();
      };

      vm.viewJob = function (id) { $location.path('/jobs/' + id); };

      vm.applyForJob = function (id, $event) {
        $event.stopPropagation();
        $location.path('/apply/' + id);
      };

      function loadJobs() {
        vm.loading = true;
        vm.error   = null;

        var params = {};
        if (vm.filters.search)    params.search     = vm.filters.search;
        if (vm.filters.location)  params.location   = vm.filters.location;
        if (vm.filters.type)      params.type       = vm.filters.type;
        if (vm.filters.minSalary) params.min_salary = vm.filters.minSalary;
        if (vm.filters.maxSalary) params.max_salary = vm.filters.maxSalary;

        JobService.getJobs(params)
          .then(function (jobs) { vm.jobs = jobs; })
          .catch(function () { vm.error = 'Failed to load job listings. Is PHP running?'; })
          .finally(function () { vm.loading = false; });
      }

      loadJobs();
    }]);

}());
