import { Configuration } from '@azure/msal-browser';

const msalConfig: Configuration = {
  auth: {
    clientId: import.meta.env.DM_AZURE_CLIENT_ID,
    authority: import.meta.env.DM_AZURE_AUTHORITY,
    redirectUri: import.meta.env.DM_REDIRECT_URI,
  },
  cache: {
    cacheLocation: 'localStorage',
    storeAuthStateInCookie: false,
  },
};

export default msalConfig;