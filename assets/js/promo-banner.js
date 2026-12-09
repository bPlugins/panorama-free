/* Panorama Viewer: dismiss the sale banner for good. */
(function () {
    var cfg = window.bppivPromoBanner;
    var btn = document.getElementById('panorama-banner-close');
    if (!btn || !cfg) return;
    btn.addEventListener('click', function (e) {
        e.preventDefault();
        var banner = document.getElementById('panorama-promo-banner');
        if (banner) {
            banner.style.transition = 'opacity .25s ease, transform .25s ease';
            banner.style.opacity = '0';
            banner.style.transform = 'translateY(-6px)';
            setTimeout(function () { banner.remove(); }, 260);
        }
        var fd = new FormData();
        fd.append('action', 'panorama_dismiss_promo_banner');
        fd.append('nonce', cfg.nonce);
        fetch(cfg.ajaxUrl, {
            method: 'POST',
            credentials: 'same-origin',
            body: fd
        });
    });
})();
