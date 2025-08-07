from flask import Blueprint, render_template, request, jsonify, redirect, url_for, flash
from ..models import User
from .. import db
from ..forms import UserForm

user_bp = Blueprint('users', __name__, template_folder='../templates/users')

@user_bp.route('/')
def list_users():
    users = User.query.order_by(User.created_at.desc()).all()
    return render_template('users/list.html', users=users)

# Add User (AJAX & normal)
@user_bp.route('/add', methods=['GET', 'POST'])
def add_user():
    form = UserForm()
    if form.validate_on_submit():
        user = User(
            username=form.username.data,
            email=form.email.data,
            full_name=form.full_name.data
        )
        if form.password.data:
            user.password = form.password.data
        else:
            flash("Password is required.", "danger")
            return render_template('users/form_modal.html', form=form)
        db.session.add(user)
        db.session.commit()
        if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
            # Render just the row for the new user
            row_html = render_template('users/_user_row.html', user=user)
            return jsonify(success=True, html=row_html)
        flash('User added successfully!', 'success')
        return redirect(url_for('users.list_users'))
    if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
        return render_template('users/form_modal.html', form=form, user=None)
    return render_template('users/form.html', form=form, user=None)

# Edit User (AJAX & normal)
@user_bp.route('/edit/<int:user_id>', methods=['GET', 'POST'])
def edit_user(user_id):
    user = User.query.get_or_404(user_id)
    form = UserForm(obj=user)
    if request.method == 'POST' and form.validate_on_submit():
        user.username = form.username.data
        user.email = form.email.data
        user.full_name = form.full_name.data
        if form.password.data:
            user.password = form.password.data
        db.session.commit()
        if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
            row_html = render_template('users/_user_row.html', user=user)
            return jsonify(success=True, html=row_html)
        flash('User updated successfully!', 'success')
        return redirect(url_for('users.list_users'))
    if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
        return render_template('users/form_modal.html', form=form, user=user)
    return render_template('users/form.html', form=form, user=user)

@user_bp.route('/delete/<int:user_id>', methods=['POST'])
def delete_user(user_id):
    user = User.query.get_or_404(user_id)
    db.session.delete(user)
    db.session.commit()
    if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
        return jsonify({'result': 'success'})
    return jsonify({'result': 'success'})