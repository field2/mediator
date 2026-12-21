import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { useNavigate } from 'react-router-dom';
import { changePassword, getUserStats } from '../api';
import Header from './Header';

const Account: React.FC = () => {
	const { user, isAuthenticated, logout } = useAuth();
	console.log('Account view:', { user, isAuthenticated });
	const navigate = useNavigate();
	const [stats, setStats] = useState<{
		movies: number;
		books: number;
		albums: number;
		friends: number;
	} | null>(null);
	const [showPasswordForm, setShowPasswordForm] = useState(false);
	const [currentPassword, setCurrentPassword] = useState('');
	const [newPassword, setNewPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [passwordError, setPasswordError] = useState('');
	const [passwordSuccess, setPasswordSuccess] = useState('');
	const [changingPassword, setChangingPassword] = useState(false);

	useEffect(() => {
		if (user) {
			getUserStats().then(setStats).catch(console.error);
		}
	}, [user]);

	const handlePasswordChange = async (event: React.FormEvent) => {
		event.preventDefault();
		setPasswordError('');
		setPasswordSuccess('');

		if (newPassword !== confirmPassword) {
			setPasswordError('New passwords do not match');
			return;
		}
		if (newPassword.length < 8) {
			setPasswordError('New password must be at least 8 characters');
			return;
		}

		setChangingPassword(true);
		try {
			await changePassword(currentPassword, newPassword);
			setPasswordSuccess('Password changed successfully');
			setCurrentPassword('');
			setNewPassword('');
			setConfirmPassword('');
		} catch (error: any) {
			setPasswordError(error.response?.data?.error || 'Failed to change password');
		} finally {
			setChangingPassword(false);
		}
	};

	if (!user) return <div className="account-view">Not signed in.</div>;

	// Assume user.signupDate is ISO string, fallback to 'N/A'
	const signupDate = user.signupDate ? new Date(user.signupDate).toLocaleDateString() : 'N/A';

	return (
		<div className="account-view page-container">
			<Header title="Account" />
			<div className="view-body padded-content">
				<h2>{user.username}</h2>
				<div className="account-email">{user.email}</div>
				<div className="account-signup-date">Signed up: {signupDate}</div>
				{stats && (
					<div className="account-signup-date">
						{stats.movies} Movies · {stats.books} Books · {stats.albums} Albums · {stats.friends}{' '}
						Friends
					</div>
				)}
				<button
					type="button"
					className="change-password-button"
					onClick={() => {
						setShowPasswordForm((current) => !current);
						setPasswordError('');
						setPasswordSuccess('');
					}}
				>
					{showPasswordForm ? 'Cancel' : 'Change Password'}
				</button>
				{showPasswordForm && (
					<form className="change-password-form" onSubmit={handlePasswordChange}>
						<div>
							<label htmlFor="current-password">Current Password</label>
							<input
								id="current-password"
								type="password"
								value={currentPassword}
								onChange={(event) => setCurrentPassword(event.target.value)}
								autoComplete="current-password"
								required
							/>
						</div>
						<div>
							<label htmlFor="new-password">New Password</label>
							<input
								id="new-password"
								type="password"
								value={newPassword}
								onChange={(event) => setNewPassword(event.target.value)}
								autoComplete="new-password"
								minLength={8}
								required
							/>
						</div>
						<div>
							<label htmlFor="confirm-password">Confirm New Password</label>
							<input
								id="confirm-password"
								type="password"
								value={confirmPassword}
								onChange={(event) => setConfirmPassword(event.target.value)}
								autoComplete="new-password"
								minLength={8}
								required
							/>
						</div>
						{passwordError && <div className="account-password-error">{passwordError}</div>}
						{passwordSuccess && <div className="account-password-success">{passwordSuccess}</div>}
						<button type="submit" className="submit button" disabled={changingPassword}>
							{changingPassword ? 'Changing...' : 'Save Password'}
						</button>
					</form>
				)}
				<button
					className="logout-button"
					onClick={() => {
						logout();
						navigate('/');
					}}
				>
					Logout
				</button>
			</div>
		</div>
	);
};

export default Account;
