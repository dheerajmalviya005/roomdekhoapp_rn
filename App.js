import { Buffer } from "buffer";
global.Buffer = global.Buffer || Buffer;
import React from 'react'
import Navigation from './src/AppRoutingNavigation/StackNavigation/Navigation'
import { ThemeProvider } from './src/Constant/theme';

const App = () => {
  return (
    <ThemeProvider initial="brand">
      <Navigation />
    </ThemeProvider>
  )
}

export default App