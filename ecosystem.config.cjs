const root = __dirname;

module.exports = {
  apps: [
    {
      name: "pfc-public-site",
      cwd: root,
      script: "npm",
      args: "run start",
      autorestart: true,
      max_memory_restart: "512M",
      env: {
        NEXT_PUBLIC_API_BASE_URL: "https://api.pakfrichicks.com",
        NEXT_PUBLIC_R2_PUBLIC_BASE_URL: "https://assets.pakfrichicks.com",
        NEXT_PUBLIC_PROTO_MAPS_KEY: "0a366bcedd26967a"
      }
    }
  ]
};
