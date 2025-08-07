document.addEventListener('DOMContentLoaded', function() {
    // Bootstrap Modal instance
    let userModalElement = document.getElementById('userModal');
    let userModal = new bootstrap.Modal(userModalElement);

    // Set the correct URL prefix!
    const PREFIX = '/users';

    function openModal(url) {
        fetch(url, {
            headers: { 'X-Requested-With': 'XMLHttpRequest' }
        })
        .then(resp => resp.text())
        .then(html => {
            document.getElementById('user-modal-content').innerHTML = html;
            userModal.show();
            bindFormSubmit(url);
        });
    }

    // Bind edit buttons
    document.querySelectorAll('.edit-user-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
            openModal(`${PREFIX}/edit/${btn.dataset.userId}`);
        });
    });

    // Bind Add button
    let addBtn = document.getElementById('add-user-btn');
    if (addBtn) {
        addBtn.addEventListener('click', function(e) {
            e.preventDefault();
            openModal(`${PREFIX}/add`);
        });
    }

    function bindFormSubmit(url) {
        let form = document.getElementById('user-modal-form');
        if (!form) return;
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            let formData = new FormData(form);
            fetch(url, {
                method: 'POST',
                headers: { 'X-Requested-With': 'XMLHttpRequest' },
                body: formData
            })
            .then(resp => resp.json())
            .then(data => {
                if (data.success) {
                    // Update or add row in table
                    let temp = document.createElement('tbody');
                    temp.innerHTML = data.html;
                    let newRow = temp.querySelector('tr');
                    let userId = newRow.getAttribute('data-user-id');
                    let table = document.getElementById('users-table').querySelector('tbody');
                    let oldRow = table.querySelector('tr[data-user-id="' + userId + '"]');
                    if (oldRow) {
                        oldRow.replaceWith(newRow);
                    } else {
                        table.prepend(newRow);
                    }
                    userModal.hide();
                    // Re-bind edit/delete handlers on updated row
                    newRow.querySelector('.edit-user-btn').addEventListener('click', function() {
                        openModal(`${PREFIX}/edit/${userId}`);
                    });
                    let delForm = newRow.querySelector('form[data-ajax="delete"]');
                    if (delForm) {
                        bindDeleteForm(delForm);
                    }
                } else {
                    // Render form again with errors
                    document.getElementById('user-modal-content').innerHTML = data.html;
                    bindFormSubmit(url);
                }
            });
        });
    }

    // AJAX delete
    function bindDeleteForm(form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            if (!confirm('Delete user?')) return;
            fetch(form.action, {
                method: 'POST',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: new URLSearchParams(new FormData(form))
            })
            .then(resp => resp.json())
            .then(data => {
                if (data.result === 'success') {
                    form.closest('tr').remove();
                }
            });
        });
    }
    document.querySelectorAll('form[data-ajax="delete"]').forEach(bindDeleteForm);
});