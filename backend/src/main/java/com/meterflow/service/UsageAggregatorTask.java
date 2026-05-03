package com.meterflow.service;

import com.meterflow.model.UsageSummary;
import com.meterflow.model.User;
import com.meterflow.repository.RequestLogRepository;
import com.meterflow.repository.UsageSummaryRepository;
import com.meterflow.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;

@Service
public class UsageAggregatorTask {

    private static final Logger logger = LoggerFactory.getLogger(UsageAggregatorTask.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RequestLogRepository requestLogRepository;

    @Autowired
    private UsageSummaryRepository usageSummaryRepository;

    // Run daily at midnight
    @Scheduled(cron = "0 0 0 * * ?")
    @Transactional
    public void aggregateDailyUsage() {
        logger.info("Running daily usage aggregation job...");
        
        LocalDateTime todayStart = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime yesterdayStart = todayStart.minusDays(1);
        String currentMonth = YearMonth.now().toString();

        List<User> users = userRepository.findAll();

        for (User user : users) {
            long count = requestLogRepository.countByUserIdAndTimestampBetween(user.getId(), yesterdayStart, todayStart);

            if (count > 0) {
                UsageSummary summary = usageSummaryRepository.findByUserAndMonth(user, currentMonth)
                        .orElse(UsageSummary.builder()
                                .user(user)
                                .month(currentMonth)
                                .apiCallCount(0)
                                .plan(user.getPlan())
                                .build());

                summary.setApiCallCount(summary.getApiCallCount() + count);
                usageSummaryRepository.save(summary);
            }
        }
        
        logger.info("Usage aggregation complete.");
    }
}
