import {
  Card,
  CardContent,
  CardMedia,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography
} from "@mui/material";
import React, { useEffect, useState } from "react";
import Slider from "@mui/material/Slider";
import { useLocation, useNavigate } from "react-router-dom";
import { searchPhone } from "../../services/services";

const BACKEND_API = process.env.REACT_APP_BACKEND_API;

function useQuery() {
  return new URLSearchParams(useLocation().search);
}
const SearchResultsPage = () => {
  const navigate = useNavigate();
  const [results, setResults] = useState([]);
  const [filteredResults, setFilteredResults] = useState([]);
  const [priceRange, setPriceRange] = useState();
  const [maxPrice, setMaxPrice] = useState(0);
  const [brand, setBrand] = useState(null);
  const [brandList, setBrandList] = useState([]);

  const handleSlider = (event, newPriceRange) => {
    setPriceRange(newPriceRange);
  };

  const handleBrandSelect = (event) => {
    setBrand(event.target.value);
  };
  // search result based con brand and price range
  useEffect(() => {
    let filtered = [...results];

    if (brand) {
      filtered = filtered.filter((phone) => phone.brand === brand);
    }

    if (priceRange) {
      filtered = filtered.filter((phone) => phone.price <= priceRange);
    }

    setFilteredResults(filtered);
  }, [priceRange, brand, results]);

  const handleClickPhone = (phoneId) => {
    navigate(`/phone/${phoneId}`);
  };
  const query = useQuery();
  const q = query.get("q");
  // fecth phone data
  useEffect(() => {
    const fetchResults = async () => {
      if (q) {
        const data = await searchPhone(q);
        const max_price = Math.max(...data.map((phone) => phone.price));
        const brands = [...new Set(data.map((phone) => phone.brand))];
        setMaxPrice(max_price);
        setPriceRange(maxPrice);
        setBrandList(brands);
        setResults(data);
        setFilteredResults(data);
      }
    };
    fetchResults();
  }, [q]);

  return (
    <Grid container spacing={2} width={"80vw"} sx={{ padding: "10px 5px" }}>
      <Grid size="grow">
        <Typography>Max Price</Typography>
        {maxPrice && (
          <Slider
            aria-label="Default"
            value={priceRange}
            defaultValue={maxPrice}
            max={maxPrice}
            onChange={handleSlider}
            valueLabelDisplay="default"
            size="small"
          />
        )}
        <FormControl fullWidth>
          <InputLabel id="demo-simple-select-label">Brand</InputLabel>
          <Select value={brand} label="Brands" onChange={handleBrandSelect}>
            {brandList &&
              brandList.map((brand) => (
                <MenuItem value={brand} key={brand}>
                  {brand}
                </MenuItem>
              ))}
          </Select>
        </FormControl>
      </Grid>
      <Grid size={10}>
        <Stack
          spacing={1}
          direction="row"
          useFlexGap
          sx={{
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "center",
            // maxWidth: "50vw",
            padding: "10px 10px"
          }}
        >
          {filteredResults.length > 0 ? (
            filteredResults.map((phone) => (
              <Card
                onClick={() => handleClickPhone(phone._id)}
                sx={{ width: 300, height: 400 }}
              >
                <CardMedia
                  sx={{ height: 200, objectFit: "contain" }}
                  key={phone._id}
                  component="img"
                  image={`${BACKEND_API}/${phone.image}`}
                ></CardMedia>
                <CardContent>
                  <Typography>{phone.title}</Typography>
                  <Typography>Price: ${phone.price}</Typography>
                </CardContent>
              </Card>
            ))
          ) : (
            <Typography>No result found!</Typography>
          )}
        </Stack>
      </Grid>
    </Grid>
  );
};

export default SearchResultsPage;
