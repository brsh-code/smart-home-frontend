import React, { useState } from 'react';
import {
  Box,
  TextField,
  FormControlLabel,
  Checkbox,
  Link,
  Grid,
  Typography,
  IconButton,
  InputAdornment,
  Divider,
  Button as MuiButton,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Google,
  Facebook,
  Apple,
  Login as LoginIcon,
  PersonAdd
} from '@mui/icons-material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import Button from '../Common/Button';
import Toast from '../Common/Toast';

const LoginForm = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Form validation schema
  const validationSchema = Yup.object({
    email: Yup.string()
      .email('Invalid email address')
      .required('Email is required'),
    password: Yup.string()
      .min(6, 'Password must be at least 6 characters')
      .required('Password is required')
  });

  // Formik form handling
  const formik = useFormik({
    initialValues: {
      email: localStorage.getItem('rememberedEmail') || '',
      password: ''
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setIsLoading(true);
        setError('');
        
        // Simulate API call - Replace with actual API call
        const response = await mockLoginAPI(values);
        
        if (response.success) {
          // Store token in localStorage
          localStorage.setItem('token', response.token);
          
          if (rememberMe) {
            localStorage.setItem('rememberedEmail', values.email);
          } else {
            localStorage.removeItem('rememberedEmail');
          }
          
          // Store user data
          localStorage.setItem('user', JSON.stringify(response.user));
          
          // Show success toast
          setToastMessage('Login successful! Redirecting...');
          setShowToast(true);
          
          // Call success callback
          if (onLoginSuccess) {
            onLoginSuccess(response.user, response.token);
          }
          
          // Navigate to dashboard
          setTimeout(() => {
            navigate('/dashboard');
          }, 1000);
          
        } else {
          setError(response.message || 'Login failed');
        }
      } catch (err) {
        setError(err.message || 'An error occurred during login');
      } finally {
        setIsLoading(false);
      }
    }
  });

  // Mock API function (replace with actual API call)
  const mockLoginAPI = async (credentials) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock validation
    const validCredentials = {
      email: 'demo@example.com',
      password: 'demo123'
    };
    
    if (
      credentials.email === validCredentials.email &&
      credentials.password === validCredentials.password
    ) {
      return {
        success: true,
        token: 'mock-jwt-token-123456',
        user: {
          id: 1,
          name: 'Demo User',
          email: credentials.email,
          role: 'user'
        },
        message: 'Login successful'
      };
    }
    
    return {
      success: false,
      message: 'Invalid email or password'
    };
  };

  const handleSocialLogin = (provider) => {
    setToastMessage(`Redirecting to ${provider} login...`);
    setShowToast(true);
    // In a real app, you would redirect to OAuth provider
    console.log(`Social login with ${provider}`);
  };

  const handleForgotPassword = () => {
    navigate('/forgot-password');
  };

  const handleDemoLogin = () => {
    formik.setValues({
      email: 'demo@example.com',
      password: 'demo123'
    });
  };

  return (
    <>
      <Box
        component="form"
        onSubmit={formik.handleSubmit}
        sx={{
          width: '100%',
          maxWidth: 400,
          margin: '0 auto',
          padding: 3,
          backgroundColor: 'background.paper',
          borderRadius: 2,
          boxShadow: 3
        }}
      >
        {/* Header */}
        <Box textAlign="center" mb={3}>
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Welcome Back
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Sign in to your Smart Home account
          </Typography>
        </Box>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Email Field */}
        <TextField
          fullWidth
          id="email"
          name="email"
          label="Email Address"
          type="email"
          value={formik.values.email}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.email && Boolean(formik.errors.email)}
          helperText={formik.touched.email && formik.errors.email}
          margin="normal"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Email color="action" />
              </InputAdornment>
            )
          }}
          disabled={isLoading}
        />

        {/* Password Field */}
        <TextField
          fullWidth
          id="password"
          name="password"
          label="Password"
          type={showPassword ? 'text' : 'password'}
          value={formik.values.password}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.password && Boolean(formik.errors.password)}
          helperText={formik.touched.password && formik.errors.password}
          margin="normal"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Lock color="action" />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  onClick={() => setShowPassword(!showPassword)}
                  edge="end"
                  disabled={isLoading}
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            )
          }}
          disabled={isLoading}
        />

        {/* Remember Me & Forgot Password */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mt={2}
          mb={3}
        >
          <FormControlLabel
            control={
              <Checkbox
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                color="primary"
                disabled={isLoading}
              />
            }
            label="Remember me"
          />
          <Link
            component="button"
            type="button"
            onClick={handleForgotPassword}
            variant="body2"
            disabled={isLoading}
            sx={{ textDecoration: 'none' }}
          >
            Forgot password?
          </Link>
        </Box>

        {/* Login Button */}
        <Button
          type="submit"
          fullWidth
          variant="contained"
          loading={isLoading}
          startIcon={<LoginIcon />}
          sx={{ mb: 2, py: 1.5 }}
        >
          {isLoading ? 'Signing In...' : 'Sign In'}
        </Button>

        {/* Demo Account Button */}
        <Button
          fullWidth
          variant="outlined"
          onClick={handleDemoLogin}
          disabled={isLoading}
          sx={{ mb: 3 }}
        >
          Try Demo Account
        </Button>

        {/* Divider */}
        <Box display="flex" alignItems="center" mb={3}>
          <Divider sx={{ flexGrow: 1 }} />
          <Typography variant="body2" color="textSecondary" sx={{ px: 2 }}>
            Or continue with
          </Typography>
          <Divider sx={{ flexGrow: 1 }} />
        </Box>

        {/* Social Login Buttons */}
        <Grid container spacing={2} mb={3}>
          <Grid item xs={4}>
            <MuiButton
              fullWidth
              variant="outlined"
              onClick={() => handleSocialLogin('Google')}
              disabled={isLoading}
              startIcon={<Google />}
              sx={{ borderRadius: 2 }}
            >
              Google
            </MuiButton>
          </Grid>
          <Grid item xs={4}>
            <MuiButton
              fullWidth
              variant="outlined"
              onClick={() => handleSocialLogin('Facebook')}
              disabled={isLoading}
              startIcon={<Facebook />}
              sx={{ borderRadius: 2 }}
            >
              Facebook
            </MuiButton>
          </Grid>
          <Grid item xs={4}>
            <MuiButton
              fullWidth
              variant="outlined"
              onClick={() => handleSocialLogin('Apple')}
              disabled={isLoading}
              startIcon={<Apple />}
              sx={{ borderRadius: 2 }}
            >
              Apple
            </MuiButton>
          </Grid>
        </Grid>

        {/* Register Link */}
        <Box textAlign="center" mt={2}>
          <Typography variant="body2" color="textSecondary">
            Don't have an account?{' '}
            <Link
              component={RouterLink}
              to="/register"
              variant="body2"
              sx={{
                textDecoration: 'none',
                fontWeight: 'bold',
                '&:hover': {
                  textDecoration: 'underline'
                }
              }}
            >
              Sign up
            </Link>
          </Typography>
        </Box>
      </Box>

      {/* Toast Notification */}
      <Toast
        open={showToast}
        onClose={() => setShowToast(false)}
        message={toastMessage}
        severity="success"
        duration={3000}
      />
    </>
  );
};

export default LoginForm;