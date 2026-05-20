# Application Flow Documentation

Although this project uses a Desktop GUI (CustomTkinter) rather than a web backend with APIs, the application follows a strict MVC-like internal flow.

## 1. Database Initialization
When the application starts up:
- `frontend/gui.py` calls `init_db()` from `backend/utils/db.py`.
- SQLAlchemy checks if the SQLite database exists. If not, it creates `users` and `attendance` tables based on the models defined in `models/__init__.py`.

## 2. User Registration Flow
- **UI Interaction**: User fills out the form in `RegisterFrame` and clicks "Capture & Register".
- **Hardware Access**: OpenCV (`cv2.VideoCapture(0)`) connects to the webcam.
- **Data Processing**:
  - Frames are read from the webcam.
  - `utils.face_recognition.detect.get_face_encodings` processes each frame to extract face locations and encodings.
  - The application collects 5 valid encodings to ensure a robust average.
- **Persistence**:
  - A new `User` record is created in the database to get an ID.
  - The 5 encodings are averaged and saved as a `.npy` file in `models/encodings/` using `utils.face_recognition.encode.save_encoding`.
  - The `.npy` file path is updated on the `User` record in the database.

## 3. Real-Time Attendance Flow
- **Initialization**: When the user clicks "Start Camera" in `AttendanceFrame`:
  - `load_encodings()` fetches all known users from the database.
  - Their respective `.npy` encoding files are loaded into memory.
- **Continuous Processing**:
  - A loop runs (using `master.after()`) to fetch frames from the webcam.
  - The frame is scaled down by 1/4 for faster processing.
  - `get_face_encodings` finds faces in the current frame.
  - `utils.face_recognition.recognize.recognize_faces` compares the frame encodings against the loaded known encodings.
- **Marking Attendance**:
  - If a match is found and the user hasn't been marked present in this active session (`self.session_marked`), a database query checks if they have a record for `today`.
  - If no record exists for today, a new `Attendance` record is created.
  - The UI draws a bounding box with the user's name in green. Unknown faces get a red bounding box.

## 4. Admin and Export Flow
- **View Records**: `ViewFrame` queries the `Attendance` table, joined with the `User` table, to fetch records sorted by date and time descending.
- **Export**: `AdminFrame` queries all attendance records, maps them to a list of dictionaries, converts them to a Pandas DataFrame, and saves them as `attendance_log.csv` in the project root.
