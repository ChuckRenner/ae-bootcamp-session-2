import { createTheme } from '@mui/material/styles';

// Bright, high-contrast palette for accessibility (WCAG AA minimum)
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0047FF',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#D6006C',
      contrastText: '#ffffff',
    },
    error: {
      main: '#C60000',
    },
    background: {
      default: '#ffffff',
      paper: '#f4f6fb',
    },
    text: {
      primary: '#0a0a0a',
      secondary: '#2b2b2b',
    },
  },
  shape: {
    borderRadius: 8,
  },
});

export default theme;
