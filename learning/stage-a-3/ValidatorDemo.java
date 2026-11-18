public class ValidatorDemo {

    private record Step(String id, String instruction){}

    private record Lesson(String title, java.util.List<Step> steps){}

    public interface LessonValidator {
        boolean isValid(Lesson lesson);
        String rule();
    }
    
    public static void main (String[] args){
        java.util.List<LessonValidator> lessonValidators = java.util.List.of(new HasTitleValidator(), new HasStepsValidator());
        
         java.util.List<Lesson> lessons =  java.util.List.of(new Lesson("videocall", java.util.List.of(new Step("0", "click on the green button"), new Step("1", "talk to your loved one"))), new Lesson("", java.util.List.of()));

        for (Lesson l : lessons) {
            for (LessonValidator lv : lessonValidators) {
                if (lv.isValid(l)) {
                    System.out.println("PASS: " + lv.rule());
                } else {
                    System.out.println("FAIL: " + lv.rule());
                }
            }        
        }

        boolean passed = true;
        Lesson good = lessons.get(0);
        Lesson bad = lessons.get(1);

        for(LessonValidator lv : lessonValidators) {
            if(!lv.isValid(good)) passed = false;

            if(lv.isValid(bad)) passed = false;
        }

        if(passed) {
            System.out.println("TEST OK");
        } else {
            System.out.println("TEST FAILED");
        }        
    }
    
    public static class HasTitleValidator implements LessonValidator{
        @Override 
        public boolean isValid(Lesson lesson){
            return !lesson.title().isBlank();
        }
        @Override
        public String rule(){
             
        return "lesson has title";            
        }
    }

    public static class HasStepsValidator implements LessonValidator{
        @Override 
        public boolean isValid(Lesson lesson){
            return !lesson.steps().isEmpty();
        }   

        @Override 
        public String rule(){
            return "lesson has steps";
        }
    }
}
