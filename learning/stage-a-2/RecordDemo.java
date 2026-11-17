public class RecordDemo{

        private record Step(String id, String instruction, String targetComponentId) { 
            }
            
        private record Lesson(String title, int durationMinutes, java.util.List<Step> steps) {
        }

        public static void main(String[] args) {
            var s1 = new Step("0", "Tap the green button", "greenCallButton");
                var s2 = new Step("1", "Say hello when you see your family", "videoFrame");
                Lesson lesson = new Lesson("Video Call", 15, java.util.List.of(s1, s2));
        
                System.out.println(lesson);
                System.out.println(lesson.steps().get(0).instruction());
        }
    }

