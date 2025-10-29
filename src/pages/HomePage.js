import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Stack,
  Tab,
  Tabs,
  Typography
} from "@mui/material";
import { getSoldOutSoon, getBestSeller } from "../services/services";
import { useNavigate } from "react-router-dom";

const BACKEND_API = process.env.REACT_APP_BACKEND_API;
function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

CustomTabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired
};

const HomePage = () => {
  const [soldOutSoon, setSoldOutSoon] = useState([]);
  const [bestSeller, setBestSeller] = useState([]);
  const navigate = useNavigate();

  const cleanPhoneTitle = (title) => {
    return title
      .replace(
        /\b(CLEAR|CLEAN|CLEAN ESN|GOOD ESN|BAD ESN|LOCKED|UNLOCKED|WORKING|AS IS|FRP LOCKED|ESN)\b/gi,
        ""
      )
      .replace(/\*[A-Z0-9\s]+\*/g, " ")
      .replace(/\b[A-Z]{3,}\b/g, "")
      .replace(/[^a-zA-Z0-9\s]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };
  const handleClickPhone = (phoneId) => {
    navigate(`phone/${phoneId}`);
  };

  useEffect(() => {
    const fetchPhones = async () => {
      try {
        const soldOutData = await getSoldOutSoon();
        setSoldOutSoon(soldOutData);
      } catch (error) {
        console.error("Error getting sold out soon phones: ", error);
      }
    };
    fetchPhones();
  }, []);

  useEffect(() => {
    const fecthPhones = async () => {
      try {
        const bestSeller = await getBestSeller();
        setBestSeller(bestSeller);
      } catch (error) {
        console.log("Error getting best seller phones: ", error);
      }
    };
    fecthPhones();
  }, []);

  const [tab, setTab] = useState(0);
  const handleTabSelect = (e, newTab) => {
    setTab(newTab);
  };

  return (
    <>
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={tab}
          onChange={handleTabSelect}
          aria-label="basic tabs example"
        >
          <Tab label="Sold Out Soon" />
          <Tab label="Best Seller" />
        </Tabs>
      </Box>
      <CustomTabPanel value={tab} index={0}>
        <Stack
          spacing={{ xs: 1, m: 2 }}
          direction={{ xs: "column", sm: "row" }}
          useFlexGap
          sx={{
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "center"
          }}
        >
          {soldOutSoon.map((phone) => (
            <Card
              onClick={() => handleClickPhone(phone._id)}
              sx={{ maxWidth: 345, height: 350 }}
            >
              <CardMedia
                sx={{ height: 200, objectFit: "contain" }}
                key={phone._id}
                component="img"
                image={`${BACKEND_API}/${phone.image}`}
              ></CardMedia>
              <CardContent>
                <Typography>{cleanPhoneTitle(phone.title)}</Typography>
                <Typography>Price: ${phone.price}</Typography>
              </CardContent>
            </Card>
          ))}
        </Stack>
      </CustomTabPanel>
      <CustomTabPanel value={tab} index={1}>
        <Stack
          spacing={{ xs: 1, m: 2 }}
          direction={{ xs: "column", sm: "row" }}
          useFlexGap
          sx={{
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "center"
          }}
        >
          {bestSeller.map((phone) => (
            <Card
              onClick={() => handleClickPhone(phone._id)}
              sx={{ maxWidth: 345, height: 350 }}
            >
              <CardMedia
                sx={{ height: 200, objectFit: "contain" }}
                key={phone._id}
                component="img"
                image={`${BACKEND_API}/${phone.image}`}
              ></CardMedia>
              <CardContent>
                <Typography>{cleanPhoneTitle(phone.title)}</Typography>
                <Typography>
                  Rating: {phone.averageRating.toFixed(1)}
                </Typography>
                <Typography>Price: ${phone.price}</Typography>
              </CardContent>
            </Card>
          ))}
        </Stack>
      </CustomTabPanel>
    </>
  );
};
export default HomePage;
