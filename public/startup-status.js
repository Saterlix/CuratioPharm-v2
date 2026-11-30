// React replaces this placeholder once the application is ready.
(function () {
  function showRecovery() {
    var status = document.getElementById('startup-status');
    if (!status) return;
    status.setAttribute('role', 'alert');
    status.innerHTML = '<strong style="font-size:28px">CuratioPharm</strong><p>Не удалось загрузить сайт.<br>Проверьте подключение к интернету и повторите попытку.</p>';
    var retry = document.createElement('button');
    retry.textContent = 'Повторить загрузку';
    retry.style.cssText = 'padding:14px 24px;border:0;border-radius:10px;background:#008765;color:white;font:inherit;cursor:pointer';
    retry.addEventListener('click', function () { window.location.reload(); });
    status.appendChild(retry);
  }
  window.addEventListener('error', showRecovery, true);
  window.setTimeout(showRecovery, 15000);
}());
