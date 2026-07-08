import * as msalBrowser from '@azure/msal-browser';
import msalConfig from './msalConfig';

const TEST_USER = {
  username: 'test@example.com',
  name: 'Test User',
  role: 'Developer',
};

const SCOPES = ["User.Read"];
const ACCESSTOKENSCOPES = [import.meta.env.DM_API_CLIENT_ID];

export const msalInstance = new msalBrowser.PublicClientApplication(msalConfig);

export const loginWithTestUser = () => {
  sessionStorage.setItem('testUser', JSON.stringify(TEST_USER));
  return Promise.resolve({ account: TEST_USER });
};

export const isTestUser = () => {
  return sessionStorage.getItem('testUser') !== null;
};

export const getAccessToken = async (): Promise<string | null> => {
  try {
    if (isTestUser()) {
      return null;
    }

    const cachedToken = localStorage.getItem('accessToken');
    const tokenExpiry = localStorage.getItem('tokenExpiry');
    const now = Math.floor(Date.now() / 1000);

    if (cachedToken && tokenExpiry && now < parseInt(tokenExpiry)) {
      return cachedToken;
    }

    const account = msalInstance.getAllAccounts()[0];
    if (!account) return null;

    const response = await msalInstance.acquireTokenSilent({
      scopes: ACCESSTOKENSCOPES,
      account,
    });

    localStorage.setItem('accessToken', response.accessToken);
    const expiresOn = response.expiresOn ?? new Date(Date.now() + 3600 * 1000); // fallback: 1 hour from now
    localStorage.setItem('tokenExpiry', Math.floor(expiresOn.getTime() / 1000).toString());

    return response.accessToken;
  } catch (err) {
    console.error('Token acquisition failed:', err);
    return null;
  }
};

export const getCurrentUser = () => {
  if (isTestUser()) {
    return JSON.parse(sessionStorage.getItem('testUser')!);
  }
  const account = msalInstance.getAllAccounts()[0];
  return account ? {
    name: account.name,
    username: account.username,
  } : null;
};

export const logout = () => {
  if (isTestUser()) {
    sessionStorage.removeItem('testUser');
    localStorage.removeItem("AccessToken");
    return Promise.resolve();
    
  }
  return msalInstance.logout();
};

/**
 * Function to trigger login with redirect
 * @returns Promise<void>
 */
export const loginWithAzureRedirect = async (): Promise<void> => {
  try {
    const account: msalBrowser.AccountInfo | null = msalInstance.getActiveAccount();
    if (!account) {
      console.warn("No active account found. Triggering login redirect...");
      const loginRequest: msalBrowser.RedirectRequest = {
        scopes: SCOPES,
      };
      await msalInstance.loginRedirect(loginRequest);
    } else {
      console.log("Active account found:", account);
      await acquireTokenSilently(account);
    }
  } catch (error) {
    console.error("Error during login redirect:", error);
  }
};

/**
 * Function to handle the redirect response
 * Must be called on app initialization to process the login redirect response
 */
export const handleRedirectResponse = async (): Promise<void> => {
  try {
    const response = await msalInstance.handleRedirectPromise();
    if (response && response.account) {
      localStorage.setItem("AccessToken", response.accessToken);
      msalInstance.setActiveAccount(response.account);
    }
  } catch (error) {
    console.error("Error handling redirect response:", error);
  }
};

/**
 * Function to acquire token silently
 * @param account - Active account for token acquisition
 * @returns Promise<void>
 */
const acquireTokenSilently = async (account: msalBrowser.AccountInfo): Promise<void> => {
  try {
    const tokenRequest: msalBrowser.SilentRequest = {
      scopes: SCOPES,
      account: account,
    };
    const tokenResponse = await msalInstance.acquireTokenSilent(tokenRequest);
    console.log("Token acquired silently:", tokenResponse);
  } catch (error) {
    console.error("Silent token acquisition failed:", error);

    if (error instanceof msalBrowser.InteractionRequiredAuthError) {
      console.warn("Interaction required. Initiating login redirect...");
      const loginRequest: msalBrowser.RedirectRequest = {
        scopes: SCOPES,
      };
      await msalInstance.loginRedirect(loginRequest);
    }
  }
};
