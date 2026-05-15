(function () {
  'use strict';

  /**
   * <confidence-indicator confidence="high" label="Email"></confidence-indicator>
   * Renders a coloured pill showing parser match confidence.
   */
  angular
    .module('jobPortalApp')
    .directive('confidenceIndicator', function () {
      return {
        restrict: 'E',
        scope: {
          confidence: '@',
          label:      '@',
        },
        template:
          '<span class="confidence-indicator confidence-{{confidence}}">' +
            '<span class="confidence-dot"></span>' +
            '<span>{{label}}: {{confidence}}</span>' +
          '</span>',
      };
    });

}());
