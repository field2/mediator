import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import { useNavigate } from 'react-router-dom';
import { changeEmail, changePassword, getUserStats } from '../api';
import { isValidEmail, normalizeEmail } from '../utils/emailValidation';
import Header from './Header';

const Account: React.FC = () => {
	const { user, isAuthenticated, logout, updateEmail } = useAuth();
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
	const [showEmailForm, setShowEmailForm] = useState(false);
	const [newEmail, setNewEmail] = useState('');
	const [emailError, setEmailError] = useState('');
	const [emailSuccess, setEmailSuccess] = useState('');
	const [changingEmail, setChangingEmail] = useState(false);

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

	const handleEmailChange = async (event: React.FormEvent) => {
		event.preventDefault();
		setEmailError('');
		setEmailSuccess('');

		const normalizedEmail = normalizeEmail(newEmail);
		if (!isValidEmail(normalizedEmail)) {
			setEmailError('Please enter a valid email address');
			return;
		}

		setChangingEmail(true);
		try {
			const result = await changeEmail(normalizedEmail);
			updateEmail(result.email);
			setNewEmail('');
			setEmailSuccess('Email changed successfully');
		} catch (error: any) {
			setEmailError(error.response?.data?.error || 'Failed to change email');
		} finally {
			setChangingEmail(false);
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
					type="button"
					className="change-email-button"
					onClick={() => {
						setShowEmailForm((current) => !current);
						setNewEmail(user.email);
						setEmailError('');
						setEmailSuccess('');
					}}
				>
					{showEmailForm ? 'Cancel' : 'Change Email'}
				</button>
				{showEmailForm && (
					<form className="change-email-form" onSubmit={handleEmailChange}>
						<div>
							<label htmlFor="new-email">Email</label>
							<input
								id="new-email"
								type="email"
								value={newEmail}
								onChange={(event) => setNewEmail(event.target.value)}
								autoComplete="email"
								required
							/>
						</div>
						{emailError && <div className="account-email-error">{emailError}</div>}
						{emailSuccess && <div className="account-email-success">{emailSuccess}</div>}
						<button type="submit" className="submit button" disabled={changingEmail}>
							{changingEmail ? 'Changing...' : 'Save Email'}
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
