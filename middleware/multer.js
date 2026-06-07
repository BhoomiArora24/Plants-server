import multer from "multer";

// ===== Common Disk Storage =====
const storage = multer.diskStorage({
  filename: function (req, file, callback) {
    callback(null, file.originalname);
  },
});

// ===== Image File Filter =====
const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) cb(null, true);
  else cb(new Error("Only images are allowed"), false);
};

// ===== Video File Filter =====
const videoFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("video/")) cb(null, true);
  else cb(new Error("Only video files are allowed"), false);
};

// ===== General File Filter (image + video allowed) =====
const mixedFilter = (req, file, cb) => {
  if (
    file.mimetype.startsWith("image/") ||
    file.mimetype.startsWith("video/")
  ) {
    cb(null, true);
  } else {
    cb(new Error("Only images and videos are allowed"), false);
  }
};

// ===== Existing Uploaders (unchanged) =====
const upload = multer({ storage, fileFilter: imageFilter });

export const uploadBannerImages = upload.array("banner", 6);

export const uploadAboutImages = upload.fields([
  { name: "headerImg", maxCount: 1 },
  { name: "ourStory", maxCount: 10 },
  { name: "categoryImg", maxCount: 10 },
]);

export const uploadItemImages = upload.fields([
  { name: "variantImg", maxCount: 6 },
  { name: "colorImg", maxCount: 6 },
  { name: "banner", maxCount: 6 },
]);

export const uploadPlantImages = multer({ storage, fileFilter: imageFilter }).any();

const videoStorage = multer.memoryStorage();

export const uploadVideoSection = multer({
  storage: videoStorage,
  fileFilter: mixedFilter,
}).fields([
  { name: "videos", maxCount: 4 }
]);


export default upload;
