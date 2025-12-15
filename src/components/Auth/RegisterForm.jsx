import React, { useState } from 'react';
import {
  Box,
  TextField,
  Grid,
  Typography,
  IconButton,
  InputAdornment,
  Alert,
  Link,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Button as MuiButton,
  CircularProgress
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Person,
  Email,
  Lock,
  Phone,
  Home,
  CheckCircle,
  ArrowBack,
  ArrowForward,
  PersonAdd
} from '@mui/icons-material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import Button from '../Common/Button';
import Toast from '../Common/Toast';

const steps = ['Account', 'Personal', 'Complete'];

const RegisterForm = ({ onRegisterSuccess }) => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Form validation schema
  const validationSchema = Yup.object({
    // Step 1: Account Details
    username: Yup.string()
      .min(3, 'Username must be at least 3 characters')
      .max(20, 'Username must be at most 20 characters')
      .matches(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores')
      .required('Username is required'),
    email: Yup.string()
      .email('Invalid email address')
      .required('Email is required'),
    password: Yup.string()
      .min(8, 'Password must be at least 8 characters')
      .matches(/[a-z]/, 'Password must contain at least one lowercase letter')
      .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .matches(/[0-9]/, 'Password must contain at least one number')
      .matches(/[!@#$%^&*]/, 'Password must contain at least one special character')
      .required('Password is required'),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password'), null], 'Passwords must match')
      .required('Confirm password is required'),

    // Step 2: Personal Details
    firstName: Yup.string()
      .min(2, 'First name must be at least 2 characters')
      .required('First name is required'),
    lastName: Yup.string()
      .min(2, 'Last name must be at least 2 characters')
      .required('Last name is required'),
    phone: Yup.string()
      .matches(/^[+]?[0-9\s\-()]{10,20}$/, 'Invalid phone number')
      .required('Phone number is required'),
    address: Yup.string()
      .min(5, 'Address must be at least 5 characters')
      .required('Address is required'),
    userType: Yup.string()
      .oneOf(['homeowner', 'tenant', 'property_manager', 'other'], 'Invalid user type')
      .required('User type is required'),
    agreeTerms: Yup.boolean()
      .oneOf([true], 'You must accept the terms and conditions')
  });

  // Formik form handling
  const formik = useFormik({
    initialValues: {
      // Step 1
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      
      // Step 2
      firstName: '',
      lastName: '',
      phone: '',
      address: '',
      userType: '',
      agreeTerms: false
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setIsLoading(true);
        setError('');
        
        // Remove confirmPassword from submission
        const { confirmPassword, agreeTerms, ...submitData } = values;
        
        // Simulate API call - Replace with actual API call
        const response = await mockRegisterAPI(submitData);
        
        if (response.success) {
          // Store token in localStorage
          localStorage.setItem('token', response.token);
          
          // Store user data
          localStorage.setItem('user', JSON.stringify(response.user));
          
          // Show success toast
          setToastMessage('Registration successful! Welcome to Smart Home.');
          setShowToast(true);
          
          // Call success callback
          if (onRegisterSuccess) {
            onRegisterSuccess(response.user, response.token);
          }
          
          // Navigate to dashboard
          setTimeout(() => {
            navigate('/dashboard');
          }, 2000);
          
        } else {
          setError(response.message || 'Registration failed');
        }
      } catch (err) {
        setError(err.message || 'An error occurred during registration');
      } finally {
        setIsLoading(false);
      }
    }
  });

  // Mock API function (replace with actual API call)
  const mockRegisterAPI = async (userData) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock validation
    const existingUsers = ['existinguser', 'testuser'];
    
    if (existingUsers.includes(userData.username)) {
      return {
        success: false,
        message: 'Username already exists'
      };
    }
    
    return {
      success: true,
      token: 'mock-jwt-token-registered-123456',
      user: {
        id: Math.floor(Math.random() * 1000),
        ...userData,
        role: 'user',
        createdAt: new Date().toISOString()
      },
      message: 'Registration successful'
    };
  };

  const handleNext = () => {
    // Validate current step before proceeding
    let isValid = true;
    
    switch (activeStep) {
      case 0: // Account step
        isValid = formik.validateField('username') &&
                  formik.validateField('email') &&
                  formik.validateField('password') &&
                  formik.validateField('confirmPassword');
        break;
      case 1: // Personal step
        isValid = formik.validateField('firstName') &&
                  formik.validateField('lastName') &&
                  formik.validateField('phone') &&
                  formik.validateField('address') &&
                  formik.validateField('userType') &&
                  formik.validateField('agreeTerms');
        break;
    }
    
    if (isValid) {
      setActiveStep((prevStep) => prevStep + 1);
      setError('');
    } else {
      setError('Please fill all required fields correctly');
    }
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
    setError('');
  };

  const handleSkip = () => {
    // Skip to complete step
    setActiveStep(2);
  };

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={2}>
            {/* Username */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                id="username"
                name="username"
                label="Username"
                value={formik.values.username}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.username && Boolean(formik.errors.username)}
                helperText={formik.touched.username && formik.errors.username}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person color="action" />
                    </InputAdornment>
                  )
                }}
                disabled={isLoading}
              />
            </Grid>

            {/* Email */}
            <Grid item xs={12}>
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
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email color="action" />
                    </InputAdornment>
                  )
                }}
                disabled={isLoading}
              />
            </Grid>

            {/* Password */}
            <Grid item xs={12} sm={6}>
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
            </Grid>

            {/* Confirm Password */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                id="confirmPassword"
                name="confirmPassword"
                label="Confirm Password"
                type={showConfirmPassword ? 'text' : 'password'}
                value={formik.values.confirmPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.confirmPassword && Boolean(formik.errors.confirmPassword)}
                helperText={formik.touched.confirmPassword && formik.errors.confirmPassword}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        edge="end"
                        disabled={isLoading}
                      >
                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
                disabled={isLoading}
              />
            </Grid>

            {/* Password Requirements */}
            <Grid item xs={12}>
              <Box
                sx={{
                  p: 2,
                  bgcolor: 'background.default',
                  borderRadius: 1,
                  border: '1px solid',
                  borderColor: 'divider'
                }}
              >
                <Typography variant="caption" fontWeight="bold" gutterBottom>
                  Password Requirements:
                </Typography>
                <Grid container spacing={0.5}>
                  {[
                    { text: 'At least 8 characters', valid: formik.values.password.length >= 8 },
                    { text: 'One uppercase letter', valid: /[A-Z]/.test(formik.values.password) },
                    { text: 'One lowercase letter', valid: /[a-z]/.test(formik.values.password) },
                    { text: 'One number', valid: /[0-9]/.test(formik.values.password) },
                    { text: 'One special character', valid: /[!@#$%^&*]/.test(formik.values.password) }
                  ].map((req, index) => (
                    <Grid item xs={12} key={index}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <CheckCircle
                          fontSize="small"
                          sx={{
                            color: req.valid ? 'success.main' : 'text.disabled'
                          }}
                        />
                        <Typography
                          variant="caption"
                          sx={{
                            color: req.valid ? 'success.main' : 'text.secondary'
                          }}
                        >
                          {req.text}
                        </Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </Grid>
          </Grid>
        );
      
      case 1:
        return (
          <Grid container spacing={2}>
            {/* First Name */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                id="firstName"
                name="firstName"
                label="First Name"
                value={formik.values.firstName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.firstName && Boolean(formik.errors.firstName)}
                helperText={formik.touched.firstName && formik.errors.firstName}
                disabled={isLoading}
              />
            </Grid>

            {/* Last Name */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                id="lastName"
                name="lastName"
                label="Last Name"
                value={formik.values.lastName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.lastName && Boolean(formik.errors.lastName)}
                helperText={formik.touched.lastName && formik.errors.lastName}
                disabled={isLoading}
              />
            </Grid>

            {/* Phone */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                id="phone"
                name="phone"
                label="Phone Number"
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.phone && Boolean(formik.errors.phone)}
                helperText={formik.touched.phone && formik.errors.phone}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Phone color="action" />
                    </InputAdornment>
                  )
                }}
                disabled={isLoading}
              />
            </Grid>

            {/* Address */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                id="address"
                name="address"
                label="Address"
                multiline
                rows={2}
                value={formik.values.address}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.address && Boolean(formik.errors.address)}
                helperText={formik.touched.address && formik.errors.address}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Home color="action" />
                    </InputAdornment>
                  )
                }}
                disabled={isLoading}
              />
            </Grid>

            {/* User Type */}
            <Grid item xs={12}>
              <FormControl
                fullWidth
                error={formik.touched.userType && Boolean(formik.errors.userType)}
                disabled={isLoading}
              >
                <InputLabel>User Type</InputLabel>
                <Select
                  id="userType"
                  name="userType"
                  value={formik.values.userType}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  label="User Type"
                >
                  <MenuItem value="homeowner">Homeowner</MenuItem>
                  <MenuItem value="tenant">Tenant</MenuItem>
                  <MenuItem value="property_manager">Property Manager</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </Select>
                {formik.touched.userType && formik.errors.userType && (
                  <FormHelperText>{formik.errors.userType}</FormHelperText>
                )}
              </FormControl>
            </Grid>

            {/* Terms and Conditions */}
            <Grid item xs={12}>
              <Box
                display="flex"
                alignItems="flex-start"
                gap={1}
                p={2}
                bgcolor="background.default"
                borderRadius={1}
                border={formik.touched.agreeTerms && formik.errors.agreeTerms ? '1px solid' : 'none'}
                borderColor="error.main"
              >
                <input
                  type="checkbox"
                  id="agreeTerms"
                  name="agreeTerms"
                  checked={formik.values.agreeTerms}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  disabled={isLoading}
                  style={{ marginTop: 4 }}
                />
                <Box>
                  <Typography variant="body2">
                    I agree to the{' '}
                    <Link href="/terms" target="_blank" sx={{ textDecoration: 'none' }}>
                      Terms and Conditions
                    </Link>{' '}
                    and{' '}
                    <Link href="/privacy" target="_blank" sx={{ textDecoration: 'none' }}>
                      Privacy Policy
                    </Link>
                  </Typography>
                  {formik.touched.agreeTerms && formik.errors.agreeTerms && (
                    <Typography variant="caption" color="error">
                      {formik.errors.agreeTerms}
                    </Typography>
                  )}
                </Box>
              </Box>
            </Grid>
          </Grid>
        );
      
      case 2:
        return (
          <Box textAlign="center" py={4}>
            <CheckCircle
              sx={{
                fontSize: 80,
                color: 'success.main',
                mb: 2
              }}
            />
            <Typography variant="h5" gutterBottom fontWeight="bold">
              Registration Complete!
            </Typography>
            <Typography variant="body1" color="textSecondary" paragraph>
              Your account has been created successfully.
            </Typography>
            <Typography variant="body2" color="textSecondary">
              You can now start setting up your smart home devices.
            </Typography>
            
            {/* User Summary */}
            <Box
              sx={{
                mt: 4,
                p: 3,
                bgcolor: 'background.default',
                borderRadius: 2,
                textAlign: 'left'
              }}
            >
              <Typography variant="subtitle1" gutterBottom fontWeight="bold">
                Account Summary:
              </Typography>
              <Grid container spacing={1}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="textSecondary">
                    Username:
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2">{formik.values.username}</Typography>
                </Grid>
                
                <Grid item xs={6}>
                  <Typography variant="caption" color="textSecondary">
                    Email:
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2">{formik.values.email}</Typography>
                </Grid>
                
                <Grid item xs={6}>
                  <Typography variant="caption" color="textSecondary">
                    Name:
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2">
                    {formik.values.firstName} {formik.values.lastName}
                  </Typography>
                </Grid>
                
                <Grid item xs={6}>
                  <Typography variant="caption" color="textSecondary">
                    User Type:
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                    {formik.values.userType?.replace('_', ' ')}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          </Box>
        );
      
      default:
        return 'Unknown step';
    }
  };

  return (
    <>
      <Box
        sx={{
          width: '100%',
          maxWidth: 600,
          margin: '0 auto',
          padding: 3,
          backgroundColor: 'background.paper',
          borderRadius: 2,
          boxShadow: 3
        }}
      >
        {/* Header */}
        <Box textAlign="center" mb={4}>
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Create Account
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Join Smart Home Automation in {steps.length} simple steps
          </Typography>
        </Box>

        {/* Stepper */}
        <Stepper activeStep={activeStep} orientation="horizontal" sx={{ mb: 4 }}>
          {steps.map((label, index) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {/* Error Alert */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Form Content */}
        <Box mb={4}>
          {getStepContent(activeStep)}
        </Box>

        {/* Navigation Buttons */}
        <Box display="flex" justifyContent="space-between">
          {activeStep > 0 && activeStep < 2 ? (
            <Button
              variant="outlined"
              onClick={handleBack}
              startIcon={<ArrowBack />}
              disabled={isLoading}
            >
              Back
            </Button>
          ) : (
            <div /> // Empty div for spacing
          )}

          {activeStep < steps.length - 1 ? (
            <Box display="flex" gap={2}>
              {activeStep === 1 && (
                <Button
                  variant="text"
                  onClick={handleSkip}
                  disabled={isLoading}
                >
                  Skip for now
                </Button>
              )}
              <Button
                variant="contained"
                onClick={handleNext}
                endIcon={<ArrowForward />}
                loading={isLoading}
              >
                {activeStep === steps.length - 2 ? 'Complete' : 'Next'}
              </Button>
            </Box>
          ) : (
            <Button
              variant="contained"
              onClick={formik.handleSubmit}
              startIcon={<PersonAdd />}
              loading={isLoading}
              sx={{ minWidth: 150 }}
            >
              Start Using Smart Home
            </Button>
          )}
        </Box>

        {/* Login Link */}
        <Box textAlign="center" mt={4} pt={2} borderTop={1} borderColor="divider">
          <Typography variant="body2" color="textSecondary">
            Already have an account?{' '}
            <Link
              component={RouterLink}
              to="/login"
              variant="body2"
              sx={{
                textDecoration: 'none',
                fontWeight: 'bold',
                '&:hover': {
                  textDecoration: 'underline'
                }
              }}
            >
              Sign in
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

export default RegisterForm;