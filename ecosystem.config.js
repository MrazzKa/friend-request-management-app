module.exports = {
  apps: [
    {
      name: "friend-request-app-3000",
      script: "./src/server.js",
      env: {
        PORT: 3000,
        NODE_ENV: "production"
      }
    },
    {
      name: "friend-request-app-4000",
      script: "./src/server.js",
      env: {
        PORT: 4000,
        NODE_ENV: "production"
      }
    }
  ]
};
