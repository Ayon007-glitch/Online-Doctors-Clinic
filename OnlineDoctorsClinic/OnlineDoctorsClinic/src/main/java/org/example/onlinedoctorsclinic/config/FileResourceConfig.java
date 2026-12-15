
package org.example.onlinedoctorsclinic.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class FileResourceConfig implements WebMvcConfigurer {

    @Value("${app.upload.dir:uploads}")
    private String uploadDirectory;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {

        Path profilePhotoPath = Paths.get(
                uploadDirectory,
                "profile-photos"
        ).toAbsolutePath().normalize();

        Path clinicPhotoPath = Paths.get(
                uploadDirectory,
                "clinic-photos"
        ).toAbsolutePath().normalize();

        registry.addResourceHandler("/profile-photos/**")
                .addResourceLocations(profilePhotoPath.toUri().toString());

        registry.addResourceHandler("/clinic-photos/**")
                .addResourceLocations(clinicPhotoPath.toUri().toString());
    }
}
