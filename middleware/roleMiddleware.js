const roleCheck = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(403).redirect("/login");
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res
        .status(403)
        .send("❌ Access Denied: You don’t have permission to access this page.");
    }

    next();
  };
};

module.exports = roleCheck;
