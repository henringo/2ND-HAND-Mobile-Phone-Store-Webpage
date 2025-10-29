import { Outlet } from "react-router-dom";
import { Stack } from "@mui/material";
import PublicNavbar from "../components/PublicNavBar";

const PublicLayout = () => {
  return (
    <Stack alignItems="center">
      <PublicNavbar />
      <Outlet />
    </Stack>
  );
};

export default PublicLayout;
