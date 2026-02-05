const isRecruiter = (req, res, next) => {
  if (!req.user || req.user.role !== "recruiter") {
    return res.status(403).json({ message: "Recruiter access only" });
  }
  next();
};

module.exports = isRecruiter;