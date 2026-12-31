// ========================================
// GUNA-ASTRA AGENT FAB TOGGLE
// Shared by index.html and blogs.html.
// ========================================

(function () {
    var fab   = document.getElementById('agentFab');
    var panel = document.getElementById('agentPanel');
    var close = document.getElementById('agentPanelClose');
    if (!fab || !panel) return;

    // Toggle panel
    fab.addEventListener('click', function () {
        var open = panel.classList.toggle('open');
        fab.classList.toggle('active', open);
    });
    close.addEventListener('click', function (e) {
        e.stopPropagation();
        panel.classList.remove('open');
        fab.classList.remove('active');
    });
    document.addEventListener('click', function (e) {
        if (!panel.contains(e.target) && e.target !== fab && !fab.contains(e.target)) {
            panel.classList.remove('open');
            fab.classList.remove('active');
        }
    });
})();
