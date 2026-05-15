(function () {
  'use strict';

  angular
    .module('jobPortalApp')
    .service('ParserService', ['$http', '$q', function ($http, $q) {
      var self = this;
      var NODE_URL = 'http://localhost:3000';

      // Parse using the client-side JS parser (always available)
      self.parseLocal = function (text) {
        if (typeof ResumeParser === 'undefined') {
          return $q.reject('Client parser not loaded');
        }
        var result = ResumeParser.parse(text);
        if (result.error) {
          return $q.reject(result.error);
        }
        return $q.resolve(result);
      };

      // Parse via the Node.js service; fall back to local on failure
      self.parse = function (text) {
        return $http.post(NODE_URL + '/parse', { text: text }, { timeout: 3000 })
          .then(function (res) {
            return res.data.data;
          })
          .catch(function () {
            // Node service unavailable — use client-side parser silently
            return self.parseLocal(text);
          });
      };
    }]);

}());
