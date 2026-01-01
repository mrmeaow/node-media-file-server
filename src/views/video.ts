export default function (videoSrc: string) {
  const makeUrl = `/watch${videoSrc}`

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${makeUrl}</title>
  <link href="/assets/video.min.css" rel="stylesheet" />
  <link rel="stylesheet" href="/assets/linearicons.min.css" />
  <link href="/assets/main.css" rel="stylesheet" />
</head>

<body class="bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 min-h-screen">
<main class="video_page">

  <!-- Action Buttons -->
  <div class="w-full max-w-7xl mx-auto px-4 mb-6">
    <div class="flex flex-wrap gap-3 justify-center items-center">

      <a class="vlc-btn inline-flex items-center gap-2.5 py-3 px-6 font-medium text-sm rounded-xl
         bg-gradient-to-r from-orange-500 to-orange-600 text-white"
         href="" target="_blank">
        <span class="lnr lnr-link"></span>
        <span>Open with VLC</span>
      </a>

      <button class="copy-btn inline-flex items-center gap-2.5 py-3 px-6 font-medium text-sm rounded-xl
         bg-gradient-to-r from-blue-500 to-blue-600 text-white"
         onclick="copyToClipboard()">
        <span class="lnr lnr-clipboard"></span>
        <span class="copy-text">Copy Link</span>
      </button>

    </div>
  </div>

  <!-- Video Player -->
  <div class="container">
    <video
      id="player"
      class="video-js vjs-layout-small"
      controls
      preload="auto"
      width="1280"
      height="720"
      data-setup="{}"
    >
      <source src="${makeUrl}" type="video/mp4" />
      <source src="${makeUrl}" type="video/webm" />
      <source src="${makeUrl}" />
    </video>
  </div>

</main>

<script src="/assets/js/video.min.js"></script>

<script>
  var MAKE_URL = "${makeUrl}";

  var player = videojs('player', { responsive: true });
  player.breakpoints(true);

  function buildBaseUrl() {
    var protocol = window.location.protocol;
    var hostname = window.location.hostname;
    var port = window.location.port ? ':' + window.location.port : '';
    return protocol + '//' + hostname + port;
  }

  function openVlc(text) {
    var btn = document.querySelector('.vlc-btn');
    var url = 'vlc://' + buildBaseUrl() + text;
    btn.href = url;
    console.log('[VLC]', url);
  }

  function copyToClipboard() {
    var fullUrl = buildBaseUrl() + MAKE_URL;

    // Safari / LAN-safe copy
    var textarea = document.createElement('textarea');
    textarea.value = fullUrl;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';

    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    try {
      document.execCommand('copy');
      showCopied();
      console.log('[COPY]', fullUrl);
    } catch (e) {
      alert('Copy failed');
      console.error(e);
    }

    document.body.removeChild(textarea);
  }

  function showCopied() {
    var copyText = document.querySelector('.copy-text');
    if (!copyText) return;

    var original = copyText.textContent;
    copyText.textContent = '✓ Copied!';
    setTimeout(function () {
      copyText.textContent = original;
    }, 2000);
  }

  document.addEventListener('DOMContentLoaded', function () {
    console.log('[MAKE_URL]', MAKE_URL);
    openVlc(MAKE_URL);
  });
</script>

</body>
</html>
`
}
