// Points each download link at the file in its game's latest GitHub release.
// A link names its file by the ending of its name (data-asset) and its repository
// (data-repo; Number Go Up's if none). The release's file names carry its version, so they
// are looked up when the page opens. Without this script, or if GitHub doesn't answer,
// every link still opens the latest release's page, where the same files are listed.
// A version label is #release (Number Go Up's) or [data-release-of="<repository>"].
(function () {
  "use strict";
  var OWNER = "MrJimmmySmitts";
  var DEFAULT = "number-go-up";

  function repoOf(element) {
    return element.getAttribute("data-repo") || DEFAULT;
  }

  function point(repo, release) {
    var assets = release.assets || [];
    document.querySelectorAll("a[data-asset]").forEach(function (link) {
      if (repoOf(link) !== repo) return;
      var ending = link.getAttribute("data-asset");
      for (var i = 0; i < assets.length; i++) {
        if (assets[i].name.slice(-ending.length) === ending) {
          link.href = assets[i].browser_download_url;
          return;
        }
      }
    });
    if (!/^v\d+\.\d+\.\d+$/.test(release.tag_name || "")) return;
    var labels = Array.prototype.slice.call(
      document.querySelectorAll('[data-release-of="' + repo + '"]'));
    var old = document.getElementById("release");
    if (old && repo === DEFAULT) labels.push(old);
    labels.forEach(function (label) {
      label.textContent = "Version " + release.tag_name.slice(1);
    });
  }

  var repos = {};
  document.querySelectorAll("a[data-asset]").forEach(function (link) {
    repos[repoOf(link)] = true;
  });
  Object.keys(repos).forEach(function (repo) {
    var api = "https://api.github.com/repos/" + OWNER + "/" + repo + "/releases/latest";
    fetch(api, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (release) { if (release) point(repo, release); })
      .catch(function () { /* the links already open the release page */ });
  });
})();
