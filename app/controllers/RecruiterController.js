(function () {
  'use strict';

  angular
    .module('jobPortalApp')
    .controller('RecruiterController', [
      'JobService', 'AuthService', '$location', '$timeout',
      function (JobService, AuthService, $location, $timeout) {
        var vm = this;

        vm.username     = null;
        vm.jobs         = [];
        vm.loading      = false;
        vm.error        = null;
        vm.successMsg   = null;
        vm.activeTab    = 'listings';
        vm.editingJob   = null;
        vm.appsView     = null;   // { job, list, loading, error }

        vm.jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'];

        vm.newJob = blankJob();

        // ── Auth guard ────────────────────────────────────────────────────────

        AuthService.checkAuth().then(function (data) {
          if (!data.logged_in) {
            $location.path('/login');
          } else {
            vm.username = data.username;
            vm.loadJobs();
          }
        });

        vm.logout = function () {
          AuthService.logout().then(function () { $location.path('/'); });
        };

        // ── Load listings ─────────────────────────────────────────────────────

        vm.loadJobs = function () {
          vm.loading = true;
          vm.error   = null;
          JobService.getJobs()
            .then(function (jobs) { vm.jobs = jobs; })
            .catch(function () { vm.error = 'Failed to load job listings.'; })
            .finally(function () { vm.loading = false; });
        };

        // ── Post new job ──────────────────────────────────────────────────────

        vm.postJob = function () {
          vm.error = null;
          if (!vm.newJob.title || !vm.newJob.company || !vm.newJob.description) {
            vm.error = 'Title, company and description are required.';
            return;
          }
          vm.loading = true;
          JobService.createJob(vm.newJob)
            .then(function () {
              flash('Job posted successfully!');
              vm.newJob    = blankJob();
              vm.activeTab = 'listings';
              vm.loadJobs();
            })
            .catch(function (err) {
              vm.error = (err.data && err.data.error) || 'Failed to post job.';
            })
            .finally(function () { vm.loading = false; });
        };

        // ── Edit job ──────────────────────────────────────────────────────────

        vm.startEdit = function (job) {
          vm.editingJob = angular.copy(job);
          vm.activeTab  = 'edit';
        };

        vm.saveEdit = function () {
          vm.loading = true;
          vm.error   = null;
          JobService.updateJob(vm.editingJob.id, vm.editingJob)
            .then(function () {
              flash('Job updated successfully!');
              vm.editingJob = null;
              vm.activeTab  = 'listings';
              vm.loadJobs();
            })
            .catch(function () { vm.error = 'Failed to update job.'; })
            .finally(function () { vm.loading = false; });
        };

        vm.cancelEdit = function () {
          vm.editingJob = null;
          vm.activeTab  = 'listings';
        };

        // ── Delete job ────────────────────────────────────────────────────────

        vm.deleteJob = function (id) {
          if (!window.confirm('Delete this job listing? This cannot be undone.')) return;
          vm.loading = true;
          JobService.deleteJob(id)
            .then(function () {
              flash('Job deleted.');
              vm.loadJobs();
            })
            .catch(function () { vm.error = 'Failed to delete job.'; })
            .finally(function () { vm.loading = false; });
        };

        // ── View applications ─────────────────────────────────────────────────

        vm.viewApplications = function (job) {
          vm.appsView  = { job: job, list: [], loading: true, error: null };
          vm.activeTab = 'applications';
          JobService.getApplications(job.id)
            .then(function (apps) { vm.appsView.list = apps; })
            .catch(function () { vm.appsView.error = 'Failed to load applications.'; })
            .finally(function () { vm.appsView.loading = false; });
        };

        vm.backToListings = function () {
          vm.appsView  = null;
          vm.activeTab = 'listings';
        };

        // ── Helpers ───────────────────────────────────────────────────────────

        function blankJob() {
          return { title: '', company: '', location: '', type: 'Full-time', salary: '', description: '', currency: 'INR' };
        }

        function flash(msg) {
          vm.successMsg = msg;
          $timeout(function () { vm.successMsg = null; }, 3000);
        }
      }
    ]);

}());
