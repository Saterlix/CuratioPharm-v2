(function () {
    var mode = 'light';
    try {
        var saved = localStorage.getItem('curatio-color-mode');
        var legacyStyle = localStorage.getItem('cp-page-style');
        var legacyTheme = localStorage.getItem('curatio-theme');
        if (saved === 'light' || saved === 'dark') mode = saved;
        else if (legacyStyle === 'nature' || legacyStyle === 'classic') mode = legacyStyle === 'nature' ? 'dark' : 'light';
        else if (legacyTheme === 'dark') mode = 'dark';
    } catch (_) { /* Storage may be blocked; switching still works. */ }
    document.documentElement.dataset.theme = mode;
    document.documentElement.dataset.pageStyle = mode;
    document.documentElement.style.colorScheme = mode;
})();
