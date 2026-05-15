(function () {
  'use strict';

  angular
    .module('jobPortalApp')
    .service('AuthService', ['$http', '$q', function ($http, $q) {
      var self = this;

      // Shared auth state — read by AppController for the navbar
      self.state = { loggedIn: false, username: null };

      self.checkAuth = function () {
        return $http.get('php/auth.php?action=check')
          .then(function (res) {
            self.state.loggedIn  = !!res.data.logged_in;
            self.state.username  = res.data.username || null;
            return res.data;
          })
          .catch(function () {
            self.state.loggedIn = false;
            self.state.username = null;
            return { logged_in: false };
          });
      };

      self.login = function (username, password, remember) {
        var payload =
          'username=' + encodeURIComponent(username) +
          '&password=' + encodeURIComponent(password) +
          '&remember=' + (remember ? '1' : '0');

        return $http.post('php/auth.php?action=login', payload, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        }).then(function (res) {
          self.state.loggedIn = true;
          self.state.username = res.data.username;
          return res.data;
        });
      };

      self.logout = function () {
        return $http.post('php/auth.php?action=logout')
          .then(function (res) {
            self.state.loggedIn = false;
            self.state.username = null;
            return res.data;
          });
      };
    }]);

}());
