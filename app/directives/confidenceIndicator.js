(function () {
  'use strict';

  var module = angular.module('jobPortalApp');

  /**
   * <confidence-indicator confidence="high" label="Email"></confidence-indicator>
   */
  module.directive('confidenceIndicator', function () {
    return {
      restrict: 'E',
      scope: { confidence: '@', label: '@' },
      template:
        '<span class="confidence-indicator confidence-{{confidence}}">' +
          '<span class="confidence-dot"></span>' +
          '<span>{{label}}: {{confidence}}</span>' +
        '</span>',
    };
  });

  // Drag-and-drop event directives (not built into AngularJS)
  module.directive('ngDragover', function () {
    return function (scope, element, attrs) {
      element.on('dragover', function (e) {
        scope.$apply(function () {
          scope.$eval(attrs.ngDragover, { $event: e });
        });
      });
    };
  });

  module.directive('ngDragleave', function () {
    return function (scope, element, attrs) {
      element.on('dragleave', function (e) {
        scope.$apply(function () {
          scope.$eval(attrs.ngDragleave, { $event: e });
        });
      });
    };
  });

  module.directive('ngDrop', function () {
    return function (scope, element, attrs) {
      element.on('drop', function (e) {
        scope.$apply(function () {
          scope.$eval(attrs.ngDrop, { $event: e });
        });
      });
    };
  });

  // File input change event (ng-change doesn't fire on <input type="file">)
  module.directive('ngFileSelect', function () {
    return function (scope, element, attrs) {
      element.on('change', function (e) {
        scope.$apply(function () {
          scope.$eval(attrs.ngFileSelect, { $event: e });
        });
      });
    };
  });

}());
