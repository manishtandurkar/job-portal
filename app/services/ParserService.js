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
            return self.parseLocal(text);
          });
      };

      // Upload a PDF file to the Node.js service for text extraction + parsing
      self.parsePdf = function (file) {
        var formData = new FormData();
        formData.append('file', file);

        return $http.post(NODE_URL + '/parse-pdf', formData, {
          headers:          { 'Content-Type': undefined },
          transformRequest: angular.identity,
          timeout:          15000,
        }).then(function (res) {
          return { parsed: res.data.data, text: res.data.text, pages: res.data.pages };
        });
      };
    }]);

}());
