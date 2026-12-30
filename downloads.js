// Points each download link at the file in its product's newest release. Every app's and
// game's releases are in one repository, AlloWorld-Releases, each tagged with its product
// and version, such as number-go-up-v0.18.0. A link names its file by the ending of its
// name (data-asset) and its product (data-product; Number Go Up if none). The files' names
// carry the version, so they are looked up when the page opens. Without this script, or if
// GitHub doesn't answer, every link still opens its product's releases, with the same files.
// A version label is #release (Number Go Up's) or [data-release-of="<product>"].
(function () {
  "use strict";
  var API = "https://api.github.com/repos/MrJimmmySmitts/AlloWorld-Releases/releases?per_page=100";
  var DEFAULT = "number-go-up";

  function productOf(element) {
    return element.getAttribute("data-product") || DEFAULT;
  }

  // The version in a tag such as number-go-up-v0.18.0, as numbers, or null for another's.
  function versionOf(release, product) {
    var tag = release.tag_name || "";
    if (release.draft || release.prerelease || tag.indexOf(product + "-v") !== 0) return null;
    var version = tag.slice(product.length + 2);
    return /^\d+\.\d+\.\d+$/.test(version) ? version.split(".").map(Number) : null;
  }

  function newest(releases, product) {
    var best = null;
    releases.forEach(function (release) {
      var version = versionOf(release, product);
      if (!version) return;
      var order = best ? version[0] - best.version[0] || version[1] - best.version[1] ||
        version[2] - best.version[2] : 1;
      if (order > 0) best = { release: release, version: version };
    });
    return best;
  }

  function point(product, found) {
    var assets = found.release.assets || [];
    document.querySelectorAll("a[data-asset]").forEach(function (link) {
      if (productOf(link) !== product) return;
      var ending = link.getAttribute("data-asset");
      for (var i = 0; i < assets.length; i++) {
        if (assets[i].name.slice(-ending.length) === ending) {
          link.href = assets[i].browser_download_url;
          return;
        }
      }
    });
    var labels = Array.prototype.slice.call(
      document.querySelectorAll('[data-release-of="' + product + '"]'));
    var own = document.getElementById("release");
    if (own && product === DEFAULT) labels.push(own);
    labels.forEach(function (label) {
      label.textContent = "Version " + found.version.join(".");
    });
  }

  var products = {};
  document.querySelectorAll("a[data-asset]").forEach(function (link) {
    products[productOf(link)] = true;
  });
  if (!Object.keys(products).length) return;
  fetch(API, { headers: { Accept: "application/vnd.github+json" } })
    .then(function (response) { return response.ok ? response.json() : []; })
    .then(function (releases) {
      Object.keys(products).forEach(function (product) {
        var found = newest(releases, product);
        if (found) point(product, found);
      });
    })
    .catch(function () { /* the links already open the releases */ });
})();
