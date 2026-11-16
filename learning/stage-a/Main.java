public class Main {
    public static void main(String[] args){
        Lesson a = new Lesson("video-call");
        Lesson b = a;
        b.setTitle("Family call");
        System.out.println("a: " + a.getTitle());
        b = new Lesson("voice-note");
        System.out.println("a: " + a.getTitle());
        System.out.println("b: " + b.getTitle());
        Lesson empty = null;
        System.out.println(empty.getTitle());

    }
}

class Lesson {
    private String title;

    Lesson(String title) { this.title = title; }

    String getTitle() { return title; }
    void setTitle(String title) { this.title = title; }
}