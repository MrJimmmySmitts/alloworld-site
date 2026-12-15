// Points each download link at the file in Number Go Up's latest GitHub release.
// The release's file names carry its version, so they are looked up when the page opens.
// Without this script, or if GitHub doesn't answer, every link still opens the latest
// release's page, where the same files are listed.
(function () {
  "use strict";
  var API = "https://api.github.com/repos/MrJimmmySmitts/number-go-up/releases/latest";

  function point(release) {
    var assets = release.assets || [];
    document.querySelectorAll("a[data-asset]").forEach(function (link) {
      var ending = link.getAttribute("data-asset");
      for (var i = 0; i < assets.length; i++) {
        if (assets[i].name.slice(-ending.length) === ending) {
          link.href = assets[i].browser_download_url;
          return;
        }
      }
    });
    var label = document.getElementById("release");
    if (label && /^v\d+\.\d+\.\d+$/.test(release.tag_name || "")) {
      label.textContent = "Version " + release.tag_name.slice(1);
    }
  }

  fetch(API, { headers: { Accept: "application/vnd.github+json" } })
    .then(function (response) { return response.ok ? response.json() : null; })
    .then(function (release) { if (release) point(release); })
    .catch(function () { /* the links already open the release page */ });
})();
