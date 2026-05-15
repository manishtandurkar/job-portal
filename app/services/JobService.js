(function () {
  'use strict';

  angular
    .module('jobPortalApp')
    .service('JobService', ['$http', function ($http) {
      var self = this;

      self.getJobs = function (filters) {
        return $http.get('php/jobs.php', { params: filters || {} })
          .then(function (res) { return res.data; });
      };

      self.getJob = function (id) {
        return $http.get('php/jobs.php', { params: { id: id } })
          .then(function (res) { return res.data; });
      };

      self.createJob = function (jobData) {
        return $http.post('php/jobs.php', jobData)
          .then(function (res) { return res.data; });
      };

      self.updateJob = function (id, jobData) {
        return $http.put('php/jobs.php?id=' + id, jobData)
          .then(function (res) { return res.data; });
      };

      self.deleteJob = function (id) {
        return $http.delete('php/jobs.php?id=' + id)
          .then(function (res) { return res.data; });
      };

      self.submitApplication = function (appData) {
        return $http.post('php/apply.php', appData)
          .then(function (res) { return res.data; });
      };

      self.getApplications = function (jobId) {
        return $http.get('php/apply.php', { params: { job_id: jobId } })
          .then(function (res) { return res.data; });
      };
    }]);

}());
