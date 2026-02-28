import NodeGeocoder from "node-geocoder";

const options = {
  provider: process.env.GEOCODER_PROVIDER as any,
  formatter: null,
};

const geocoder = NodeGeocoder(options);

export default geocoder;
