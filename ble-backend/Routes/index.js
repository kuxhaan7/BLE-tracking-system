const authRoute = require("./auth.routes");
const roleRoute = require("./role.routes");
const laneRoutes = require("./lane.routes");
const hubRoutes = require("./hub.routes");
const locationRoutes = require("./location.routes");
const userRoutes = require("./user.routes");
const vendorRoutes = require("./vendorReg.routes");
const vehicleRoutes = require("./vehicle.routes");
const commmonRoutes = require("./common.routes");
const zoneRoutes = require("./zone.routes");
const departmentRoutes = require("./department.routes");
const costcenterRoutes = require("./costcenter.routes");
const clientRoutes = require("./client.routes");
const brandRoutes = require("./brand.routes");
const processRoutes = require("./process.routes");
const blereaderRoutes = require("./blereader.routes");
const bletagRoutes = require("./bletag.routes");
const attendanceRoutes = require("./attendance.routes");
const userlogRoutes = require("./userlog.routes");
const breachRoutes = require("./breach.routes");
const alertRoutes = require("./alert.routes");
const productRoutes = require("./product.routes");
const dashboardRoutes = require("./dashboard.routes");

const app = require("../app");

//! always remove /api before pushing to server
function appRouter() {
  app.use("/v1/auth", authRoute);
  app.use("/v1/roles", roleRoute);
  app.use("/v1/routes", laneRoutes);
  app.use("/v1/hubs", hubRoutes);
  app.use("/v1/users", userRoutes);
  app.use("/v1/vendors", vendorRoutes);
  app.use("/v1/vehicles", vehicleRoutes);
  app.use("/v1", commmonRoutes);
  app.use("/v1/zone", zoneRoutes);
  app.use("/v1/department", departmentRoutes);
  app.use("/v1/dashboard", dashboardRoutes);
  app.use("/v1/costcenter", costcenterRoutes);
  app.use("/v1/clients", clientRoutes);
  app.use("/v1/brands", brandRoutes);
  app.use("/v1/process", processRoutes);
  app.use("/v1/location", locationRoutes);
  app.use("/v1/blereader", blereaderRoutes);
  app.use("/v1/bletag", bletagRoutes);
  app.use("/v1/attendance", attendanceRoutes);
  app.use("/v1/userlog", userlogRoutes);
  app.use("/v1/breach", breachRoutes);
  app.use("/v1/alerts", alertRoutes);
  app.use("/v1/product", productRoutes);
}
module.exports = appRouter;
