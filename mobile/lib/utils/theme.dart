import 'package:flutter/material.dart';

import 'package:google_fonts/google_fonts.dart';



/// Mid Care design system — matches Stitch UI.

class AppColors {

  static const Color primary = Color(0xFF2D5A50);

  static const Color primaryDark = Color(0xFF234840);

  static const Color primaryLight = Color(0xFF3D7A6C);

  static const Color accentMint = Color(0xFFA8DADC);

  static const Color accentMintLight = Color(0xFFD4F0E8);

  static const Color accentPurple = Color(0xFF6D5D8E);

  static const Color accentPurpleLight = Color(0xFFE8E0F0);

  static const Color accentPeach = Color(0xFFF4C7B1);

  static const Color accentOrange = Color(0xFFE8A87C);

  static const Color background = Color(0xFFF4F6F9);

  static const Color card = Colors.white;

  static const Color textPrimary = Color(0xFF1A2E28);

  static const Color textSecondary = Color(0xFF6B7C76);

  static const Color border = Color(0xFFE2E8E6);

  static const Color danger = Color(0xFFC45C5C);

  static const Color warning = Color(0xFFE8A87C);

  static const Color info = Color(0xFF5B8DEF);

  static const Color splashStart = Color(0xFFE8F4F8);

  static const Color splashEnd = Color(0xFFF0E8F4);

  static const Color paymentBg = Color(0xFF0A0A0A);

}



class AppText {

  static TextStyle display(String text, {double size = 28, Color? color}) =>

      GoogleFonts.playfairDisplay(fontSize: size, fontWeight: FontWeight.w700, color: color ?? AppColors.textPrimary);



  static TextStyle title(String text, {double size = 20}) =>

      GoogleFonts.inter(fontSize: size, fontWeight: FontWeight.w700, color: AppColors.textPrimary);



  static TextStyle body(String text, {Color? color, double size = 14}) =>

      GoogleFonts.inter(fontSize: size, color: color ?? AppColors.textSecondary);



  static TextStyle label(String text) =>

      GoogleFonts.inter(fontSize: 11, fontWeight: FontWeight.w600, letterSpacing: 0.8, color: AppColors.textSecondary);

}



class AppTheme {

  static ThemeData get light {

    final base = ThemeData.light(useMaterial3: true);

    return base.copyWith(

      scaffoldBackgroundColor: AppColors.background,

      colorScheme: ColorScheme.fromSeed(seedColor: AppColors.primary, primary: AppColors.primary),

      textTheme: GoogleFonts.interTextTheme(base.textTheme),

      appBarTheme: AppBarTheme(

        backgroundColor: AppColors.background,

        foregroundColor: AppColors.textPrimary,

        elevation: 0,

        centerTitle: false,

        titleTextStyle: GoogleFonts.playfairDisplay(fontSize: 22, fontWeight: FontWeight.w700, color: AppColors.primary),

      ),

      elevatedButtonTheme: ElevatedButtonThemeData(

        style: ElevatedButton.styleFrom(

          backgroundColor: AppColors.primary,

          foregroundColor: Colors.white,

          elevation: 0,

          padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 24),

          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),

          textStyle: GoogleFonts.inter(fontWeight: FontWeight.w600, fontSize: 15),

        ),

      ),

      inputDecorationTheme: InputDecorationTheme(

        filled: true,

        fillColor: Colors.white,

        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),

        border: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: AppColors.border)),

        enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: AppColors.border)),

        focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(14), borderSide: const BorderSide(color: AppColors.primary, width: 1.5)),

      ),

    );

  }

}


