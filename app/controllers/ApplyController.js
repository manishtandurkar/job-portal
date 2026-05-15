(function () {
  'use strict';

  angular
    .module('jobPortalApp')
    .controller('ApplyController', [
      'JobService', 'ParserService', '$routeParams', '$timeout', '$location',
      function (JobService, ParserService, $routeParams, $timeout, $location) {
        var vm = this;

        vm.job       = null;
        vm.loading   = false;
        vm.submitting = false;
        vm.parsing   = false;
        vm.success   = false;
        vm.error     = null;
        vm.isDragging = false;
        vm.resumeText = '';
        vm.charCount  = 0;
        vm.pdfPages   = null;

        vm.application = {
          name:        '',
          email:       '',
          phone:       '',
          skills:      [],
          experience:  '',
          coverLetter: '',
        };

        vm.parsedFields = {
          name:       { confidence: 'none' },
          email:      { confidence: 'none' },
          phone:      { confidence: 'none' },
          skills:     { confidence: 'none' },
          experience: { confidence: 'none' },
        };

        var parseDebounce = null;

        // ── Resume input ──────────────────────────────────────────────────────

        vm.onResumeInput = function () {
          vm.charCount = vm.resumeText.length;
          if (parseDebounce) $timeout.cancel(parseDebounce);
          if (vm.resumeText.length < 20) return;
          parseDebounce = $timeout(function () {
            parseResume(vm.resumeText);
          }, 500);
        };

        // ── Drag and drop ─────────────────────────────────────────────────────

        vm.onDragOver = function ($event) {
          $event.preventDefault();
          vm.isDragging = true;
        };

        vm.onDragLeave = function () {
          vm.isDragging = false;
        };

        vm.onDrop = function ($event) {
          $event.preventDefault();
          vm.isDragging = false;
          var file = $event.dataTransfer.files[0];
          if (!file) return;
          handleFile(file);
        };

        vm.onFileSelect = function ($event) {
          var file = $event.target.files[0];
          if (!file) return;
          // Reset input so the same file can be re-selected
          $event.target.value = '';
          handleFile(file);
        };

        function handleFile(file) {
          var name = file.name.toLowerCase();
          vm.error = null;

          if (name.endsWith('.pdf')) {
            vm.parsing = true;
            ParserService.parsePdf(file)
              .then(function (result) {
                vm.resumeText = result.text;
                vm.charCount  = vm.resumeText.length;
                vm.pdfPages   = result.pages;
                vm.parsedFields = result.parsed;
                animatePopulate(result.parsed);
              })
              .catch(function (err) {
                vm.error = (err.data && err.data.error) || 'Could not parse PDF. Make sure it contains selectable text.';
              })
              .finally(function () { vm.parsing = false; });

          } else if (name.endsWith('.txt')) {
            var reader = new FileReader();
            reader.onload = function (e) {
              $timeout(function () {
                vm.resumeText = e.target.result;
                vm.charCount  = vm.resumeText.length;
                vm.pdfPages   = null;
                parseResume(vm.resumeText);
              });
            };
            reader.readAsText(file);

          } else {
            vm.error = 'Only PDF or .txt files are supported.';
          }
        }

        // ── Parse & auto-fill ─────────────────────────────────────────────────

        function parseResume(text) {
          vm.parsing = true;
          ParserService.parse(text)
            .then(function (result) {
              vm.parsedFields = result;
              animatePopulate(result);
            })
            .catch(angular.noop)
            .finally(function () { vm.parsing = false; });
        }

        function animatePopulate(result) {
          var delay = 0;

          [
            ['name', 'name'],
            ['email', 'email'],
            ['phone', 'phone'],
            ['experience', 'experience'],
          ].forEach(function (pair) {
            var field = pair[0], key = pair[1];
            var parsed = result[field];
            if (parsed && parsed.value !== null) {
              (function (f, v, d) {
                $timeout(function () {
                  vm.application[f] = v;
                  markFieldPopulated(f);
                }, d);
              }(key, parsed.value, delay));
              delay += 200;
            }
          });

          if (result.skills && result.skills.value && result.skills.value.length) {
            $timeout(function () {
              vm.application.skills = result.skills.value;
            }, delay);
          }
        }

        function markFieldPopulated(fieldName) {
          // Briefly add CSS class for the animation (handled via ng-class binding in view)
          vm['_populated_' + fieldName] = true;
          $timeout(function () {
            vm['_populated_' + fieldName] = false;
          }, 1200);
        }

        vm.isPopulated = function (field) {
          return !!vm['_populated_' + field];
        };

        // ── Submit ────────────────────────────────────────────────────────────

        vm.submit = function () {
          vm.error = null;
          if (!vm.application.name || !vm.application.email) {
            vm.error = 'Name and email are required to submit your application.';
            return;
          }

          vm.submitting = true;

          var payload = {
            job_id:      $routeParams.id,
            name:        vm.application.name,
            email:       vm.application.email,
            phone:       vm.application.phone,
            skills:      vm.application.skills,
            experience:  vm.application.experience,
            resume_text: vm.resumeText,
          };

          JobService.submitApplication(payload)
            .then(function () { vm.success = true; })
            .catch(function (err) {
              vm.error = (err.data && err.data.error) || 'Failed to submit. Please try again.';
            })
            .finally(function () { vm.submitting = false; });
        };

        vm.goBack = function () { $location.path('/jobs'); };

        // ── Load job ──────────────────────────────────────────────────────────

        vm.loading = true;
        JobService.getJob($routeParams.id)
          .then(function (job) { vm.job = job; })
          .catch(function () { vm.error = 'Job listing not found.'; })
          .finally(function () { vm.loading = false; });
      }
    ]);

}());
