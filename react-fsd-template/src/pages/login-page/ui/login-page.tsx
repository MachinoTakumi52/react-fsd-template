import { zodResolver } from "@hookform/resolvers/zod";
import { Box, Button, Container, createTheme, Link, Stack, ThemeProvider, Typography } from "@mui/material";
import { useForm } from "react-hook-form";
import { Link as RouterLink } from "react-router-dom";
import { login } from "@features/login";
import { isNumericPasswordInput, loginFormDefaultValues, loginFormFieldNames, loginFormSchema, type LoginFormValues } from "@pages/login-page/model/login-form-schema";
import { useErrorNotification } from "@shared/lib/error";
import { ControlledTextField } from "@shared/ui";

const loginTheme = createTheme({
  palette: {
    mode: "dark",
    background: {
      default: "#000",
      paper: "#000",
    },
  },
});

type LoginPageProps = {
  onLoginSuccess: () => void;
};

export const LoginPage = ({ onLoginSuccess }: LoginPageProps) => {
  const { notifyError } = useErrorNotification();
  const {
    control,
    handleSubmit,
    formState: { isSubmitting, isValid },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: loginFormDefaultValues,
    mode: "onChange",
  });

  const handleLogin = async (values: LoginFormValues) => {
    try {
      await login(values);
    } catch (error) {
      notifyError(error, "en");
      return;
    }

    onLoginSuccess();
  };

  return (
    <ThemeProvider theme={loginTheme}>
      <Box component="main" sx={{ minHeight: "100svh", bgcolor: "background.default", color: "text.primary", py: 4 }}>
        <Container maxWidth="sm">
          <Stack spacing={3}>
            <Typography component="h1" variant="h2">
              Login
            </Typography>
            <Typography>Enter your email address and password.</Typography>
            <Stack component="form" spacing={2} noValidate onSubmit={handleSubmit(handleLogin)}>
              <ControlledTextField name={loginFormFieldNames.email} control={control} label="Email address" type="email" autoComplete="email" />
              <ControlledTextField
                name={loginFormFieldNames.password}
                control={control}
                label="Password"
                type="password"
                autoComplete="current-password"
                acceptValue={isNumericPasswordInput}
                onPaste={(event) => {
                  if (!isNumericPasswordInput(event.clipboardData.getData("text/plain"))) {
                    event.preventDefault();
                  }
                }}
                slotProps={{ htmlInput: { inputMode: "numeric" } }}
              />
              <Button type="submit" variant="contained" size="large" disabled={!isValid || isSubmitting}>
                {isSubmitting ? "Logging in..." : "Login"}
              </Button>
            </Stack>
            <Link component={RouterLink} to="/" color="inherit">
              Back to home
            </Link>
          </Stack>
        </Container>
      </Box>
    </ThemeProvider>
  );
};
