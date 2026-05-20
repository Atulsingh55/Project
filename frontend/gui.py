import customtkinter as ctk
from tkinter import messagebox
import cv2
from PIL import Image, ImageTk
import os
import sys
from pathlib import Path

# Add project root to sys.path so we can import modules
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.append(str(BASE_DIR))

from backend.utils.db import get_session, init_db
from models import User, Attendance
from utils.face_recognition.detect import get_face_encodings
from utils.face_recognition.encode import save_encoding, load_all_encodings
from utils.face_recognition.recognize import recognize_faces
from backend.utils.time_utils import get_ist_date
from backend.utils.logger import get_logger

logger = get_logger(__name__)

# Basic Setup
ctk.set_appearance_mode("System")  # Modes: "System" (standard), "Dark", "Light"
ctk.set_default_color_theme("blue")  # Themes: "blue" (standard), "green", "dark-blue"

class AttendanceApp(ctk.CTk):
    def __init__(self):
        super().__init__()
        
        # Initialize database
        init_db()

        self.title("Automated Attendance System")
        self.geometry("1000x650")
        
        # configure grid layout (1x2)
        self.grid_rowconfigure(0, weight=1)
        self.grid_columnconfigure(1, weight=1)

        # create sidebar frame with widgets
        self.sidebar_frame = ctk.CTkFrame(self, width=200, corner_radius=0)
        self.sidebar_frame.grid(row=0, column=0, sticky="nsew")
        self.sidebar_frame.grid_rowconfigure(6, weight=1)

        self.logo_label = ctk.CTkLabel(self.sidebar_frame, text="Attendance System", font=ctk.CTkFont(size=20, weight="bold"))
        self.logo_label.grid(row=0, column=0, padx=20, pady=(20, 10))

        self.sidebar_btn_register = ctk.CTkButton(self.sidebar_frame, text="Register Face", command=self.show_register_frame)
        self.sidebar_btn_register.grid(row=1, column=0, padx=20, pady=10)

        self.sidebar_btn_attendance = ctk.CTkButton(self.sidebar_frame, text="Start Attendance", command=self.show_attendance_frame)
        self.sidebar_btn_attendance.grid(row=2, column=0, padx=20, pady=10)

        self.sidebar_btn_view = ctk.CTkButton(self.sidebar_frame, text="View Attendance", command=self.show_view_frame)
        self.sidebar_btn_view.grid(row=3, column=0, padx=20, pady=10)
        
        self.sidebar_btn_admin = ctk.CTkButton(self.sidebar_frame, text="Admin Dashboard", command=self.show_admin_frame)
        self.sidebar_btn_admin.grid(row=4, column=0, padx=20, pady=10)

        self.appearance_mode_label = ctk.CTkLabel(self.sidebar_frame, text="Appearance Mode:", anchor="w")
        self.appearance_mode_label.grid(row=7, column=0, padx=20, pady=(10, 0))
        self.appearance_mode_optionemenu = ctk.CTkOptionMenu(self.sidebar_frame, values=["Light", "Dark", "System"],
                                                                       command=self.change_appearance_mode_event)
        self.appearance_mode_optionemenu.grid(row=8, column=0, padx=20, pady=(10, 20))

        # create main frames
        self.register_frame = RegisterFrame(self)
        self.attendance_frame = AttendanceFrame(self)
        self.view_frame = ViewFrame(self)
        self.admin_frame = AdminFrame(self)

        # set default frame
        self.show_attendance_frame()

    def change_appearance_mode_event(self, new_appearance_mode: str):
        ctk.set_appearance_mode(new_appearance_mode)

    def hide_all_frames(self):
        self.register_frame.grid_forget()
        self.attendance_frame.grid_forget()
        self.view_frame.grid_forget()
        self.admin_frame.grid_forget()

    def show_register_frame(self):
        self.hide_all_frames()
        self.register_frame.grid(row=0, column=1, sticky="nsew", padx=20, pady=20)

    def show_attendance_frame(self):
        self.hide_all_frames()
        self.attendance_frame.grid(row=0, column=1, sticky="nsew", padx=20, pady=20)

    def show_view_frame(self):
        self.hide_all_frames()
        self.view_frame.load_data()
        self.view_frame.grid(row=0, column=1, sticky="nsew", padx=20, pady=20)
        
    def show_admin_frame(self):
        self.hide_all_frames()
        self.admin_frame.grid(row=0, column=1, sticky="nsew", padx=20, pady=20)

class RegisterFrame(ctk.CTkFrame):
    def __init__(self, master, **kwargs):
        super().__init__(master, **kwargs)
        self.grid_columnconfigure(0, weight=1)
        self.grid_rowconfigure(6, weight=1)

        self.label = ctk.CTkLabel(self, text="Register New User", font=ctk.CTkFont(size=24, weight="bold"))
        self.label.grid(row=0, column=0, pady=(20, 10))

        self.name_entry = ctk.CTkEntry(self, placeholder_text="Full Name", width=300)
        self.name_entry.grid(row=1, column=0, pady=10)

        self.dept_entry = ctk.CTkEntry(self, placeholder_text="Department", width=300)
        self.dept_entry.grid(row=2, column=0, pady=10)
        
        self.email_entry = ctk.CTkEntry(self, placeholder_text="Email", width=300)
        self.email_entry.grid(row=3, column=0, pady=10)

        self.capture_btn = ctk.CTkButton(self, text="Capture & Register", command=self.start_registration)
        self.capture_btn.grid(row=4, column=0, pady=20)

        self.status_label = ctk.CTkLabel(self, text="", text_color="green")
        self.status_label.grid(row=5, column=0, pady=10)

    def start_registration(self):
        name = self.name_entry.get()
        dept = self.dept_entry.get()
        email = self.email_entry.get()

        if not name:
            messagebox.showerror("Error", "Name is required!")
            return

        self.status_label.configure(text="Opening webcam... Please look at the camera.")
        self.master.update()

        # Try to capture an encoding
        # Use DirectShow on Windows for faster startup
        cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)
        cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
        cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
        
        if not cap.isOpened():
            # Fallback to default
            cap = cv2.VideoCapture(0)
            
        if not cap.isOpened():
             messagebox.showerror("Error", "Could not access webcam.")
             return
             
        captured = False
        encodings = []
        
        # Capture multiple frames to ensure we get a face
        for _ in range(30):
            ret, frame = cap.read()
            if not ret:
                continue
                
            frame_encodings, _ = get_face_encodings(frame)
            if frame_encodings:
                encodings.append(frame_encodings[0])
                if len(encodings) >= 5: # Get 5 encodings for a better average
                    captured = True
                    break
            
            # Simple UI feedback (shows a window briefly)
            cv2.imshow("Registering...", frame)
            cv2.waitKey(100)
            
        cap.release()
        cv2.destroyAllWindows()

        if captured:
            session = get_session()
            try:
                # 1. Create DB record first to get ID
                new_user = User(name=name, department=dept, email=email)
                session.add(new_user)
                session.commit()
                
                # 2. Save encodings
                encoding_path = save_encoding(new_user.id, encodings)
                
                # 3. Save profile picture (use one of the captured frames)
                profile_dir = BASE_DIR / "models" / "profiles"
                profile_dir.mkdir(parents=True, exist_ok=True)
                profile_path = profile_dir / f"{new_user.id}_profile.jpg"
                cv2.imwrite(str(profile_path), frame) # frame is available from the capture loop
                
                # 4. Update DB record with paths
                new_user.face_encoding_path = encoding_path
                new_user.profile_pic_path = str(profile_path)
                session.commit()
                
                self.status_label.configure(text=f"Successfully registered {name}!", text_color="green")
                self.name_entry.delete(0, 'end')
                self.dept_entry.delete(0, 'end')
                self.email_entry.delete(0, 'end')
                logger.info(f"Registered new user: {name} with profile pic.")
                
                # 5. Notify backend to reload encodings
                try:
                    import urllib.request
                    req = urllib.request.Request("http://127.0.0.1:5000/api/reload", method="POST")
                    urllib.request.urlopen(req)
                except Exception as e:
                    logger.warning(f"Failed to notify backend reload: {e}")
                
            except Exception as e:
                session.rollback()
                logger.error(f"Error registering user: {e}")
                self.status_label.configure(text="Registration failed. Check logs.", text_color="red")
            finally:
                session.close()
        else:
            self.status_label.configure(text="Failed to detect face. Try again.", text_color="red")


class AttendanceFrame(ctk.CTkFrame):
    def __init__(self, master, **kwargs):
        super().__init__(master, **kwargs)
        self.grid_columnconfigure(0, weight=1)
        self.grid_rowconfigure(1, weight=1)

        self.label = ctk.CTkLabel(self, text="Real-Time Attendance", font=ctk.CTkFont(size=24, weight="bold"))
        self.label.grid(row=0, column=0, pady=(20, 10))

        # Video feed label
        self.video_label = ctk.CTkLabel(self, text="")
        self.video_label.grid(row=1, column=0, padx=10, pady=10)

        # Controls
        self.controls_frame = ctk.CTkFrame(self)
        self.controls_frame.grid(row=2, column=0, pady=10)
        
        self.start_btn = ctk.CTkButton(self.controls_frame, text="Start Camera", command=self.start_camera)
        self.start_btn.grid(row=0, column=0, padx=10)
        
        self.stop_btn = ctk.CTkButton(self.controls_frame, text="Stop Camera", command=self.stop_camera, state="disabled")
        self.stop_btn.grid(row=0, column=1, padx=10)

        self.cap = None
        self.is_running = False
        
        # Encodings data
        self.known_encodings = []
        self.known_user_ids = []
        
        # Keep track of who has been marked present in this session to avoid spamming DB
        self.session_marked = set() 

    def load_encodings(self):
        session = get_session()
        try:
            users = session.query(User).all()
            self.known_encodings, self.known_user_ids = load_all_encodings(users)
            logger.info(f"Loaded encodings for {len(self.known_encodings)} users.")
        finally:
            session.close()

    def start_camera(self):
        self.load_encodings()
        # Use DirectShow on Windows for faster startup
        self.cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)
        self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
        self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
        
        if not self.cap.isOpened():
            # Fallback
            self.cap = cv2.VideoCapture(0)
            
        if not self.cap.isOpened():
             messagebox.showerror("Error", "Could not access webcam.")
             return
             
        self.is_running = True
        self.start_btn.configure(state="disabled")
        self.stop_btn.configure(state="normal")
        self.session_marked = set()
        self.update_frame()

    def stop_camera(self):
        self.is_running = False
        if self.cap:
            self.cap.release()
            self.cap = None
        self.video_label.configure(image="")
        self.start_btn.configure(state="normal")
        self.stop_btn.configure(state="disabled")

    def mark_attendance(self, user_id):
        if user_id in self.session_marked:
            return # Already marked in this UI session
            
        session = get_session()
        try:
            user = session.query(User).filter(User.id == user_id).first()
            if not user:
                return
                
            today = get_ist_date()
            # Check for existing record today
            existing = session.query(Attendance).filter(
                Attendance.user_id == user_id,
                Attendance.date == today
            ).first()
            
            if not existing:
                new_att = Attendance(user_id=user_id)
                session.add(new_att)
                session.commit()
                logger.info(f"Marked attendance for {user.name}")
                self.session_marked.add(user_id)
        except Exception as e:
            logger.error(f"Error marking attendance: {e}")
        finally:
            session.close()

    def update_frame(self):
        if self.is_running and self.cap:
            ret, frame = self.cap.read()
            if ret:
                # Resize for faster processing
                small_frame = cv2.resize(frame, (0, 0), fx=0.25, fy=0.25)
                
                # Get encodings for current frame
                frame_encodings, face_locations = get_face_encodings(small_frame)
                
                if frame_encodings:
                    identified_ids = recognize_faces(frame_encodings, self.known_encodings, self.known_user_ids)
                    
                    # Draw rectangles and labels
                    session = get_session()
                    try:
                        for (top, right, bottom, left), user_id in zip(face_locations, identified_ids):
                            # Scale back up
                            top *= 4; right *= 4; bottom *= 4; left *= 4
                            
                            color = (0, 0, 255) # Red for unknown
                            label = "Unknown"
                            
                            if user_id is not None:
                                user = session.query(User).filter(User.id == user_id).first()
                                if user:
                                    label = user.name
                                    color = (0, 255, 0) # Green for known
                                    self.mark_attendance(user_id)
                                    
                            cv2.rectangle(frame, (left, top), (right, bottom), color, 2)
                            cv2.putText(frame, label, (left, top - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.75, color, 2)
                    finally:
                        session.close()

                # Convert to ImageTk format
                rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                img = Image.fromarray(rgb_frame)
                imgtk = ctk.CTkImage(light_image=img, dark_image=img, size=(640, 480))
                
                self.video_label.imgtk = imgtk # keep reference
                self.video_label.configure(image=imgtk)
                
            self.master.after(30, self.update_frame)


class ViewFrame(ctk.CTkFrame):
    def __init__(self, master, **kwargs):
        super().__init__(master, **kwargs)
        self.grid_columnconfigure(0, weight=1)
        self.grid_rowconfigure(1, weight=1)

        self.label = ctk.CTkLabel(self, text="Attendance Records", font=ctk.CTkFont(size=24, weight="bold"))
        self.label.grid(row=0, column=0, pady=(20, 10))
        
        # Simple text box to display records for now
        self.textbox = ctk.CTkTextbox(self, width=800, height=400)
        self.textbox.grid(row=1, column=0, padx=20, pady=10)
        
        self.refresh_btn = ctk.CTkButton(self, text="Refresh", command=self.load_data)
        self.refresh_btn.grid(row=2, column=0, pady=10)

    def load_data(self):
        self.textbox.delete("0.0", "end")
        self.textbox.insert("end", f"{'Date':<15} | {'Time':<15} | {'Name':<30} | {'Status':<15}\n")
        self.textbox.insert("end", "-"*80 + "\n")
        
        session = get_session()
        try:
            records = session.query(Attendance).order_by(Attendance.date.desc(), Attendance.time.desc()).all()
            for r in records:
                user_name = r.user.name if r.user else "Unknown"
                self.textbox.insert("end", f"{r.date!s:<15} | {r.time!s:<15} | {user_name:<30} | {r.status:<15}\n")
        except Exception as e:
            logger.error(f"Error loading attendance: {e}")
        finally:
            session.close()

class AdminFrame(ctk.CTkFrame):
    def __init__(self, master, **kwargs):
        super().__init__(master, **kwargs)
        self.grid_columnconfigure(0, weight=1)
        self.grid_rowconfigure(1, weight=1)
        
        self.label = ctk.CTkLabel(self, text="Admin Dashboard", font=ctk.CTkFont(size=24, weight="bold"))
        self.label.grid(row=0, column=0, pady=(20, 10))
        
        self.tabview = ctk.CTkTabview(self, width=800)
        self.tabview.grid(row=1, column=0, padx=20, pady=10, sticky="nsew")
        
        self.tabview.add("User Management")
        self.tabview.add("Data Export & Stats")
        
        # Setup User Management Tab
        self.setup_user_management()
        
        # Setup Export Tab
        self.setup_export_tab()

    def setup_user_management(self):
        tab = self.tabview.tab("User Management")
        tab.grid_columnconfigure(0, weight=1)
        tab.grid_rowconfigure(1, weight=1)
        
        self.user_scroll = ctk.CTkScrollableFrame(tab, height=400)
        self.user_scroll.grid(row=1, column=0, sticky="nsew", padx=10, pady=10)
        self.user_scroll.grid_columnconfigure(1, weight=1)
        
        self.refresh_users_btn = ctk.CTkButton(tab, text="Refresh User List", command=self.load_users)
        self.refresh_users_btn.grid(row=0, column=0, pady=10)
        
        self.load_users()

    def load_users(self):
        # Clear existing
        for widget in self.user_scroll.winfo_children():
            widget.destroy()
            
        session = get_session()
        try:
            users = session.query(User).all()
            for i, user in enumerate(users):
                u_frame = ctk.CTkFrame(self.user_scroll)
                u_frame.grid(row=i, column=0, sticky="ew", pady=5, padx=5)
                u_frame.grid_columnconfigure(1, weight=1)
                
                name_lbl = ctk.CTkLabel(u_frame, text=f"ID: {user.id} | {user.name}", font=ctk.CTkFont(weight="bold"))
                name_lbl.grid(row=0, column=0, padx=10, pady=5, sticky="w")
                
                dept_lbl = ctk.CTkLabel(u_frame, text=f"Dept: {user.department or 'N/A'}")
                dept_lbl.grid(row=0, column=1, padx=10, pady=5, sticky="w")
                
                del_btn = ctk.CTkButton(u_frame, text="Delete", fg_color="red", hover_color="#8B0000", 
                                        width=60, command=lambda u=user: self.delete_user(u))
                del_btn.grid(row=0, column=2, padx=10, pady=5)
        finally:
            session.close()

    def delete_user(self, user):
        if not messagebox.askyesno("Confirm", f"Delete user {user.name} and all their attendance data?"):
            return
            
        session = get_session()
        try:
            # Delete attendance first
            session.query(Attendance).filter(Attendance.user_id == user.id).delete()
            # Delete user
            u_to_del = session.query(User).filter(User.id == user.id).first()
            if u_to_del:
                session.delete(u_to_del)
                session.commit()
                messagebox.showinfo("Success", f"Deleted {user.name}")
                self.load_users()
        except Exception as e:
            logger.error(f"Error deleting user: {e}")
            messagebox.showerror("Error", "Could not delete user.")
        finally:
            session.close()

    def setup_export_tab(self):
        tab = self.tabview.tab("Data Export & Stats")
        tab.grid_columnconfigure(0, weight=1)
        
        self.stats_label = ctk.CTkLabel(tab, text="System Statistics", font=ctk.CTkFont(size=18, weight="bold"))
        self.stats_label.grid(row=0, column=0, pady=(20, 10))
        
        self.stats_text = ctk.CTkLabel(tab, text="Loading stats...")
        self.stats_text.grid(row=1, column=0, pady=10)
        
        self.export_btn = ctk.CTkButton(tab, text="Export All Attendance (CSV)", command=self.export_csv)
        self.export_btn.grid(row=2, column=0, pady=20)
        
        self.refresh_stats_btn = ctk.CTkButton(tab, text="Refresh Stats", command=self.update_stats)
        self.refresh_stats_btn.grid(row=3, column=0, pady=10)
        self.update_stats()

    def update_stats(self):
        session = get_session()
        try:
            u_count = session.query(User).count()
            a_count = session.query(Attendance).count()
            self.stats_text.configure(text=f"Total Registered Users: {u_count}\nTotal Attendance Records: {a_count}")
        finally:
            session.close()

    def export_csv(self):
        import pandas as pd
        session = get_session()
        try:
            records = session.query(Attendance).all()
            data = []
            for r in records:
                data.append({
                    "Date": r.date,
                    "Time": r.time,
                    "User_ID": r.user_id,
                    "Name": r.user.name if r.user else "Unknown",
                    "Department": r.user.department if r.user else "",
                    "Email": r.user.email if r.user else "",
                    "Status": r.status
                })
            if data:
                df = pd.DataFrame(data)
                out_path = Path(BASE_DIR) / "attendance_report.csv"
                df.to_csv(out_path, index=False)
                messagebox.showinfo("Success", f"Exported {len(data)} records to {out_path.name}")
                logger.info(f"Exported attendance report to {out_path}")
            else:
                messagebox.showinfo("Info", "No records found in database.")
        except Exception as e:
            logger.error(f"Error exporting CSV: {e}")
            messagebox.showerror("Error", "Failed to export data.")
        finally:
            session.close()

if __name__ == "__main__":
    app = AttendanceApp()
    app.mainloop()
