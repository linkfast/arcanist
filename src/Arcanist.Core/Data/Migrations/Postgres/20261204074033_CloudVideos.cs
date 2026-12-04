using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Arcanist.Core.Data.Migrations.Postgres
{
    /// <inheritdoc />
    public partial class CloudVideos : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "VideoId",
                table: "UserUploads",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IncludeVideos",
                table: "LibraryCloudSyncs",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "VideoId",
                table: "UserUploads");

            migrationBuilder.DropColumn(
                name: "IncludeVideos",
                table: "LibraryCloudSyncs");
        }
    }
}
