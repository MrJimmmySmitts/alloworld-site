// Points each download link at its file in the newest of its product's releases that has one,
// as a version can come out for one system before the others. Every app's and game's releases
// are in one repository, AlloWorld-Releases, each tagged with its product and version, such as
// number-go-up-v0.18.0. A link names its file by the ending of its name (data-asset) and its
// product (data-product; Number Go Up if none). The files' names carry the version, so they
// are looked up when the page opens. Without this script, or if GitHub doesn't answer, every
// link still opens its product's releases, with the same files.
// [data-version-of="<ending>"] gets the version of that file added to its words. A label for
// the whole product is #release (Number Go Up's) or [data-release-of="<product>"]: it's left
// alone while its files are of different versions, and so is the link to their checksums.
(function () {
  "use strict";
  var API = "https://api.github.com/repos/MrJimmmySmitts/AlloWorld-Releases/releases?per_page=100";
  var DEFAULT = "number-go-up";
  var SUMS = "SHA256SUMS.txt";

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

  // The product's published releases, newest first.
  function releasesOf(releases, product) {
    return releases.map(function (release) {
      return { version: versionOf(release, product), assets: release.assets || [] };
    }).filter(function (each) { return each.version; }).sort(function (one, other) {
      return other.version[0] - one.version[0] || other.version[1] - one.version[1] ||
        other.version[2] - one.version[2];
    });
  }

  // The newest file with that ending, and its version; null if no release has one.
  function newest(found, ending) {
    for (var i = 0; i < found.length; i++) {
      for (var j = 0; j < found[i].assets.length; j++) {
        var asset = found[i].assets[j];
        if (asset.name.slice(-ending.length) === ending) {
          return { url: asset.browser_download_url, version: found[i].version.join(".") };
        }
      }
    }
    return null;
  }

  function each(selector, product, does) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), function (element) {
      if (productOf(element) === product) does(element);
    });
  }

  function point(product, found) {
    var versions = {};
    each("a[data-asset]", product, function (link) {
      var ending = link.getAttribute("data-asset");
      var file = newest(found, ending);
      if (file && ending !== SUMS) {
        link.href = file.url;
        versions[file.version] = true;
      }
    });
    each("[data-version-of]", product, function (label) {
      var file = newest(found, label.getAttribute("data-version-of"));
      if (file) label.textContent += ", version " + file.version;
    });
    if (Object.keys(versions).length !== 1) return;
    each('a[data-asset="' + SUMS + '"]', product, function (link) {
      var file = newest(found, SUMS);
      if (file && versions[file.version]) link.href = file.url;
    });
    var labels = Array.prototype.slice.call(
      document.querySelectorAll('[data-release-of="' + product + '"]'));
    var own = document.getElementById("release");
    if (own && product === DEFAULT) labels.push(own);
    labels.forEach(function (label) {
      label.textContent = "Version " + Object.keys(versions)[0];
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
        point(product, releasesOf(releases, product));
      });
    })
    .catch(function () { /* the links already open the releases */ });
})();
