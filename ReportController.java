// Add these imports at the top
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "http://localhost:5173") // Allow React to connect
public class ReportController {

    @Autowired
    private ReportRepository reportRepository;

    // 1. GET ALL REPORTS (For Officer Dashboard)
    @GetMapping("/all")
    public List<Report> getAllReports() {
        return reportRepository.findAllByOrderByTimestampDesc(); 
    }

    // 2. UPDATE REPORT STATUS
    @PatchMapping("/{id}/status")
    public Report updateStatus(@PathVariable Long id, @RequestBody String newStatus) {
        Report report = reportRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Report not found"));
        report.setStatus(newStatus);
        return reportRepository.save(report);
    }
}
